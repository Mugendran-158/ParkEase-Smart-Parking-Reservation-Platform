package com.parkease;

import com.parkease.dto.BookingRequest;
import com.parkease.dto.BookingResponse;
import com.parkease.entity.*;
import com.parkease.exception.BadRequestException;
import com.parkease.exception.SlotUnavailableException;
import com.parkease.repository.*;
import com.parkease.service.impl.BookingServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class BookingConflictTest {

    @Mock
    private BookingRepository bookingRepository;

    @Mock
    private ParkingSlotRepository slotRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private VehicleRepository vehicleRepository;

    @Mock
    private PaymentRepository paymentRepository;

    @Mock
    private ParkingLocationRepository locationRepository;

    @Mock
    private com.parkease.service.NotificationService notificationService;

    @InjectMocks
    private BookingServiceImpl bookingService;

    private User customer;
    private ParkingLocation location;
    private ParkingSlot slot;
    private Vehicle vehicle;

    @BeforeEach
    void setUp() {
        customer = new User("Customer Test", "customer@example.com", "+1234567890", "pass", Role.ROLE_CUSTOMER);
        customer.setId(1L);

        location = new ParkingLocation("Test Center", "123 Street", "Bengaluru", "Desc", "123", "CCTV");
        location.setId(10L);

        slot = new ParkingSlot(location, "A-01", "CAR", new BigDecimal("50.00"));
        slot.setId(100L);
        slot.setActive(true);

        vehicle = new Vehicle(customer, "KA-05-MM-1234", "CAR");
        vehicle.setId(50L);
    }

    @Test
    @DisplayName("Should successfully book available slot and calculate price accurately on backend")
    void testSuccessfulBookingAndPriceCalculation() {
        LocalDateTime start = LocalDateTime.now().plusHours(2);
        LocalDateTime end = start.plusHours(3); // 3 hours duration

        BookingRequest request = new BookingRequest(100L, "KA-05-MM-1234", "CAR", start, end);

        when(userRepository.findByEmail("customer@example.com")).thenReturn(Optional.of(customer));
        when(slotRepository.findByIdWithLock(100L)).thenReturn(Optional.of(slot));
        when(bookingRepository.countOverlappingBookings(100L, start, end)).thenReturn(0L); // No conflicts
        when(vehicleRepository.findByUserIdAndVehicleNumber(1L, "KA-05-MM-1234")).thenReturn(Optional.of(vehicle));

        when(bookingRepository.save(any(Booking.class))).thenAnswer(invocation -> {
            Booking b = invocation.getArgument(0);
            b.setId(999L);
            return b;
        });

        BookingResponse response = bookingService.createBooking("customer@example.com", request);

        assertNotNull(response);
        assertEquals("A-01", response.getSlotNumber());
        assertEquals(3, response.getTotalHours());
        // 3 hours * 50.00 = 150.00
        assertEquals(new BigDecimal("150.00"), response.getTotalAmount());
        assertEquals(BookingStatus.CONFIRMED, response.getBookingStatus());
        assertNotNull(response.getBookingReference());
        verify(paymentRepository, times(1)).save(any(Payment.class));
    }

    @Test
    @DisplayName("Should reject booking when overlapping reservation exists (Conflict Detection)")
    void testOverlappingBookingRejection() {
        LocalDateTime start = LocalDateTime.now().plusHours(1);
        LocalDateTime end = start.plusHours(2);

        BookingRequest request = new BookingRequest(100L, "KA-05-MM-1234", "CAR", start, end);

        when(userRepository.findByEmail("customer@example.com")).thenReturn(Optional.of(customer));
        when(slotRepository.findByIdWithLock(100L)).thenReturn(Optional.of(slot));
        // Simulate existing overlapping booking in DB
        when(bookingRepository.countOverlappingBookings(100L, start, end)).thenReturn(1L);

        SlotUnavailableException ex = assertThrows(SlotUnavailableException.class,
                () -> bookingService.createBooking("customer@example.com", request));

        assertTrue(ex.getMessage().contains("already reserved"));
        verify(bookingRepository, never()).save(any(Booking.class));
        verify(paymentRepository, never()).save(any(Payment.class));
    }

    @Test
    @DisplayName("Should reject booking when requested start time is after end time")
    void testInvalidTimeInterval() {
        LocalDateTime start = LocalDateTime.now().plusHours(3);
        LocalDateTime end = LocalDateTime.now().plusHours(2); // End before start

        BookingRequest request = new BookingRequest(100L, "KA-05-MM-1234", "CAR", start, end);

        when(userRepository.findByEmail("customer@example.com")).thenReturn(Optional.of(customer));

        assertThrows(BadRequestException.class, () -> bookingService.createBooking("customer@example.com", request));
    }

    @Test
    @DisplayName("Should successfully cancel upcoming booking before start time")
    void testCancelUpcomingBooking() {
        Booking booking = new Booking(
                "BK-12345678", customer, slot, vehicle,
                LocalDateTime.now().plusDays(1), LocalDateTime.now().plusDays(1).plusHours(2),
                2, new BigDecimal("100.00"), BookingStatus.CONFIRMED
        );
        booking.setId(200L);

        when(bookingRepository.findById(200L)).thenReturn(Optional.of(booking));
        when(bookingRepository.save(any(Booking.class))).thenReturn(booking);

        BookingResponse response = bookingService.cancelBooking(200L, "customer@example.com");

        assertNotNull(response);
        assertEquals(BookingStatus.CANCELLED, response.getBookingStatus());
    }

    @Test
    @DisplayName("Should reject cancellation after booking start time has passed")
    void testCancelPastBookingFails() {
        Booking pastBooking = new Booking(
                "BK-12345678", customer, slot, vehicle,
                LocalDateTime.now().minusHours(1), LocalDateTime.now().plusHours(1),
                2, new BigDecimal("100.00"), BookingStatus.CONFIRMED
        );
        pastBooking.setId(201L);

        when(bookingRepository.findById(201L)).thenReturn(Optional.of(pastBooking));

        BadRequestException ex = assertThrows(BadRequestException.class,
                () -> bookingService.cancelBooking(201L, "customer@example.com"));

        assertTrue(ex.getMessage().contains("Cannot cancel booking after the reserved start time"));
    }
}
