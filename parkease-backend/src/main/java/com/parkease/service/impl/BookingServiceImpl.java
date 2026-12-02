package com.parkease.service.impl;

import com.parkease.dto.AdminStatsDto;
import com.parkease.dto.BookingRequest;
import com.parkease.dto.BookingResponse;
import com.parkease.dto.CustomerDashboardStatsDto;
import com.parkease.entity.*;
import com.parkease.exception.BadRequestException;
import com.parkease.exception.ResourceNotFoundException;
import com.parkease.exception.SlotUnavailableException;
import com.parkease.repository.*;
import com.parkease.service.BookingService;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class BookingServiceImpl implements BookingService {

    private final BookingRepository bookingRepository;
    private final ParkingSlotRepository slotRepository;
    private final UserRepository userRepository;
    private final VehicleRepository vehicleRepository;
    private final PaymentRepository paymentRepository;
    private final ParkingLocationRepository locationRepository;
    private final com.parkease.service.NotificationService notificationService;

    public BookingServiceImpl(BookingRepository bookingRepository,
                              ParkingSlotRepository slotRepository,
                              UserRepository userRepository,
                              VehicleRepository vehicleRepository,
                              PaymentRepository paymentRepository,
                              ParkingLocationRepository locationRepository,
                              com.parkease.service.NotificationService notificationService) {
        this.bookingRepository = bookingRepository;
        this.slotRepository = slotRepository;
        this.userRepository = userRepository;
        this.vehicleRepository = vehicleRepository;
        this.paymentRepository = paymentRepository;
        this.locationRepository = locationRepository;
        this.notificationService = notificationService;
    }

    /**
     * Creates a new parking booking with strict concurrency control.
     * Uses PESSIMISTIC_WRITE lock on the ParkingSlot to prevent double booking.
     */
    @Override
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public BookingResponse createBooking(String userEmail, BookingRequest request) {
        // 1. Fetch authenticated user
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userEmail));

        // 2. Validate booking time window
        LocalDateTime now = LocalDateTime.now().minusMinutes(10); // 10-min grace window for UI latency
        if (request.getStartTime().isBefore(now)) {
            throw new BadRequestException("Start time cannot be in the past. Please select a future time.");
        }
        if (!request.getStartTime().isBefore(request.getEndTime())) {
            throw new BadRequestException("Exit time must be after entry time.");
        }
        long durationMinutes = java.time.Duration.between(request.getStartTime(), request.getEndTime()).toMinutes();
        if (durationMinutes < 30) {
            throw new BadRequestException("Minimum parking duration is 30 minutes.");
        }

        // 3. Concurrency control: Acquire pessimistic write lock on the slot row
        ParkingSlot slot = slotRepository.findByIdWithLock(request.getSlotId())
                .orElseThrow(() -> new ResourceNotFoundException("Parking slot not found with id: " + request.getSlotId()));

        if (Boolean.FALSE.equals(slot.getActive())) {
            throw new BadRequestException("The requested parking slot is currently inactive/unavailable.");
        }

        // 4. Overlap check within the lock:
        // Overlap formula: existingStart < requestedEnd AND existingEnd > requestedStart
        long conflictCount = bookingRepository.countOverlappingBookings(
                slot.getId(),
                request.getStartTime(),
                request.getEndTime()
        );

        if (conflictCount > 0) {
            throw new SlotUnavailableException("Double-booking prevented: Slot " + slot.getSlotNumber() +
                    " is already reserved for the requested interval (" +
                    request.getStartTime() + " to " + request.getEndTime() + ").");
        }

        // 5. Find or register vehicle
        String vehicleNum = request.getVehicleNumber().trim().toUpperCase();
        Vehicle vehicle = vehicleRepository.findByUserIdAndVehicleNumber(user.getId(), vehicleNum)
                .orElseGet(() -> {
                    Vehicle newV = new Vehicle(user, vehicleNum,
                            request.getVehicleType() != null ? request.getVehicleType().toUpperCase() : slot.getVehicleType());
                    return vehicleRepository.save(newV);
                });

        // 6. Calculate duration and total price strictly on the backend
        Duration duration = Duration.between(request.getStartTime(), request.getEndTime());
        int totalHours = (int) Math.ceil((double) duration.toMinutes() / 60.0);
        if (totalHours <= 0) {
            totalHours = 1;
        }

        BigDecimal totalAmount = slot.getPricePerHour().multiply(BigDecimal.valueOf(totalHours));

        // 7. Generate unique booking reference (e.g., BK-XXXXXXXX)
        String bookingRef = "BK-" + UUID.randomUUID().toString().replace("-", "").substring(0, 8).toUpperCase();

        // 8. Save booking
        Booking booking = new Booking(
                bookingRef,
                user,
                slot,
                vehicle,
                request.getStartTime(),
                request.getEndTime(),
                totalHours,
                totalAmount,
                BookingStatus.CONFIRMED
        );
        Booking savedBooking = bookingRepository.save(booking);

        // 9. Record demo payment
        String paymentRef = "PAY-" + UUID.randomUUID().toString().replace("-", "").substring(0, 8).toUpperCase();
        Payment payment = new Payment(
                savedBooking,
                paymentRef,
                totalAmount,
                request.getPaymentMethod() != null ? request.getPaymentMethod() : "DEMO_CARD",
                PaymentStatus.COMPLETED
        );
        paymentRepository.save(payment);

        // 10. Dispatch system notifications
        try {
            notificationService.createNotification(
                    user,
                    "Booking Confirmed: " + bookingRef,
                    "Your parking slot " + slot.getSlotNumber() + " at " + slot.getLocation().getName() + " is confirmed for " + request.getStartTime().toString().replace("T", " ") + " to " + request.getEndTime().toString().replace("T", " ") + ". Reference: " + bookingRef,
                    NotificationType.BOOKING_CONFIRMATION
            );
            notificationService.createNotification(
                    user,
                    "Payment Received: ₹" + totalAmount,
                    "Simulated payment of ₹" + totalAmount + " via " + (request.getPaymentMethod() != null ? request.getPaymentMethod() : "DEMO_PAYMENT") + " received for booking " + bookingRef + ".",
                    NotificationType.PAYMENT_CONFIRMATION
            );
        } catch (Exception e) {
            // Notification failure should not abort booking transaction
        }

        return convertToResponse(savedBooking, "COMPLETED");
    }

    @Override
    @Transactional(readOnly = true)
    public List<BookingResponse> getMyBookings(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userEmail));

        return bookingRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(b -> convertToResponse(b, "COMPLETED"))
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public BookingResponse getBookingById(Long id, String userEmail, boolean isAdmin) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with id: " + id));

        // Ownership enforcement: Only admin or the booking owner can access
        if (!isAdmin && !booking.getUser().getEmail().equalsIgnoreCase(userEmail)) {
            throw new AccessDeniedException("You do not have permission to view this booking.");
        }

        return convertToResponse(booking, "COMPLETED");
    }

    @Override
    @Transactional
    public BookingResponse cancelBooking(Long id, String userEmail) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with id: " + id));

        // Ownership check
        if (!booking.getUser().getEmail().equalsIgnoreCase(userEmail)) {
            throw new AccessDeniedException("You cannot cancel another user's booking.");
        }

        if (booking.getBookingStatus() == BookingStatus.CANCELLED) {
            throw new BadRequestException("Booking is already cancelled.");
        }

        if (booking.getBookingStatus() == BookingStatus.COMPLETED) {
            throw new BadRequestException("Completed bookings cannot be cancelled.");
        }

        // Cannot cancel if booking has already started
        if (LocalDateTime.now().isAfter(booking.getStartTime())) {
            throw new BadRequestException("Cannot cancel booking after the reserved start time (" + booking.getStartTime() + ").");
        }

        booking.setBookingStatus(BookingStatus.CANCELLED);
        Booking updated = bookingRepository.save(booking);

        try {
            notificationService.createNotification(
                    booking.getUser(),
                    "Booking Cancelled: " + booking.getBookingReference(),
                    "Your reservation for slot " + booking.getSlot().getSlotNumber() + " at " + booking.getSlot().getLocation().getName() + " has been cancelled. Simulated refund initiated.",
                    NotificationType.BOOKING_CANCELLATION
            );
        } catch (Exception e) {
            // Non-blocking
        }

        return convertToResponse(updated, "REFUNDED_DEMO");
    }

    @Override
    @Transactional(readOnly = true)
    public List<BookingResponse> searchBookingsAdmin(BookingStatus status, Long locationId, String search) {
        return bookingRepository.searchBookingsAdmin(status, locationId, search)
                .stream()
                .map(b -> convertToResponse(b, "COMPLETED"))
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public AdminStatsDto getAdminDashboardStats() {
        AdminStatsDto stats = new AdminStatsDto();
        stats.setTotalCustomers(userRepository.countByRole(Role.ROLE_CUSTOMER));
        stats.setTotalLocations(locationRepository.countByActiveTrue());
        stats.setTotalSlots(slotRepository.countByActiveTrue());
        stats.setTotalBookings(bookingRepository.count());
        stats.setConfirmedBookings(bookingRepository.countByBookingStatus(BookingStatus.CONFIRMED));
        stats.setCompletedBookings(bookingRepository.countByBookingStatus(BookingStatus.COMPLETED));
        stats.setCancelledBookings(bookingRepository.countByBookingStatus(BookingStatus.CANCELLED));
        stats.setTotalRevenue(bookingRepository.calculateTotalRevenue());

        // Location occupancy overview
        List<ParkingLocation> locations = locationRepository.findAll();
        List<Map<String, Object>> occupancyList = new ArrayList<>();
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime endCheck = now.plusHours(2);

        for (ParkingLocation loc : locations) {
            long totalSlots = slotRepository.countByLocationIdAndActiveTrue(loc.getId());
            List<Long> bookedSlotIds = bookingRepository.findBookedSlotIdsForLocationAndInterval(loc.getId(), now, endCheck);
            Map<String, Object> map = new HashMap<>();
            map.put("locationId", loc.getId());
            map.put("name", loc.getName());
            map.put("city", loc.getCity());
            map.put("totalSlots", totalSlots);
            map.put("bookedSlots", bookedSlotIds.size());
            map.put("availableSlots", Math.max(0, totalSlots - bookedSlotIds.size()));
            occupancyList.add(map);
        }
        stats.setLocationOccupancy(occupancyList);

        // Recent 5 bookings
        List<BookingResponse> recent = bookingRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .limit(5)
                .map(b -> convertToResponse(b, "COMPLETED"))
                .collect(Collectors.toList());
        stats.setRecentBookings(recent);

        return stats;
    }

    @Override
    @Transactional(readOnly = true)
    public CustomerDashboardStatsDto getCustomerDashboardStats(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userEmail));

        List<Booking> allUserBookings = bookingRepository.findByUserIdOrderByCreatedAtDesc(user.getId());
        long totalBookings = allUserBookings.size();
        long upcomingBookings = bookingRepository.countUpcomingBookingsByUser(user.getId());
        long completedBookings = bookingRepository.countByUserIdAndBookingStatus(user.getId(), BookingStatus.COMPLETED);
        long cancelledBookings = bookingRepository.countByUserIdAndBookingStatus(user.getId(), BookingStatus.CANCELLED);

        double totalSpent = allUserBookings.stream()
                .filter(b -> b.getBookingStatus() != BookingStatus.CANCELLED)
                .mapToDouble(b -> b.getTotalAmount() != null ? b.getTotalAmount().doubleValue() : 0.0)
                .sum();

        List<BookingResponse> recent = allUserBookings.stream()
                .limit(5)
                .map(b -> convertToResponse(b, "COMPLETED"))
                .collect(Collectors.toList());

        return new CustomerDashboardStatsDto(
                totalBookings,
                upcomingBookings,
                completedBookings,
                cancelledBookings,
                totalSpent,
                recent
        );
    }

    private BookingResponse convertToResponse(Booking b, String paymentStatus) {
        BookingResponse dto = new BookingResponse();
        dto.setId(b.getId());
        dto.setBookingReference(b.getBookingReference());
        dto.setUserId(b.getUser().getId());
        dto.setCustomerName(b.getUser().getFullName());
        dto.setCustomerEmail(b.getUser().getEmail());
        dto.setSlotId(b.getSlot().getId());
        dto.setSlotNumber(b.getSlot().getSlotNumber());
        dto.setLocationId(b.getSlot().getLocation().getId());
        dto.setLocationName(b.getSlot().getLocation().getName());
        dto.setLocationAddress(b.getSlot().getLocation().getAddress());
        dto.setLocationCity(b.getSlot().getLocation().getCity());
        dto.setVehicleNumber(b.getVehicle().getVehicleNumber());
        dto.setVehicleType(b.getVehicle().getVehicleType());
        dto.setStartTime(b.getStartTime());
        dto.setEndTime(b.getEndTime());
        dto.setTotalHours(b.getTotalHours());
        dto.setPricePerHour(b.getSlot().getPricePerHour());
        dto.setTotalAmount(b.getTotalAmount());
        dto.setBookingStatus(b.getBookingStatus());
        dto.setEntryTime(b.getEntryTime());
        dto.setExitTime(b.getExitTime());
        dto.setCreatedAt(b.getCreatedAt());
        dto.setPaymentStatus(paymentStatus);
        return dto;
    }
}
