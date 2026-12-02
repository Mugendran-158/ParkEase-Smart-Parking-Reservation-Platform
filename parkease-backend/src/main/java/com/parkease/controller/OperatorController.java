package com.parkease.controller;

import com.parkease.dto.ApiResponse;
import com.parkease.dto.BookingResponse;
import com.parkease.entity.Booking;
import com.parkease.entity.BookingStatus;
import com.parkease.entity.NotificationType;
import com.parkease.exception.BadRequestException;
import com.parkease.exception.ResourceNotFoundException;
import com.parkease.repository.BookingRepository;
import com.parkease.service.NotificationService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/operator")
public class OperatorController {

    private final BookingRepository bookingRepository;
    private final NotificationService notificationService;

    public OperatorController(BookingRepository bookingRepository, NotificationService notificationService) {
        this.bookingRepository = bookingRepository;
        this.notificationService = notificationService;
    }

    /**
     * Operator / Admin: Verify QR code scan and retrieve full reservation details
     */
    @GetMapping("/verify/{ref}")
    public ResponseEntity<BookingResponse> verifyBooking(@PathVariable String ref) {
        Booking booking = bookingRepository.findByBookingReference(ref.trim())
                .orElseThrow(() -> new ResourceNotFoundException("Booking reference not found: " + ref));

        return ResponseEntity.ok(convertToResponse(booking));
    }

    /**
     * Confirm vehicle physical entry at parking barrier
     */
    @PostMapping("/entry/{ref}")
    @Transactional
    public ResponseEntity<ApiResponse> confirmVehicleEntry(@PathVariable String ref) {
        Booking booking = bookingRepository.findByBookingReference(ref.trim())
                .orElseThrow(() -> new ResourceNotFoundException("Booking reference not found: " + ref));

        if (booking.getBookingStatus() == BookingStatus.CANCELLED) {
            throw new BadRequestException("Denied: Booking is cancelled.");
        }
        if (booking.getBookingStatus() == BookingStatus.COMPLETED) {
            throw new BadRequestException("Denied: Booking already marked completed.");
        }
        if (booking.getEntryTime() != null) {
            throw new BadRequestException("Vehicle has already checked in at: " + booking.getEntryTime());
        }

        booking.setEntryTime(LocalDateTime.now());
        bookingRepository.save(booking);

        try {
            notificationService.createNotification(
                    booking.getUser(),
                    "Vehicle Checked In: " + booking.getVehicle().getVehicleNumber(),
                    "Your vehicle has entered " + booking.getSlot().getLocation().getName() + " (Bay " + booking.getSlot().getSlotNumber() + ") at " + LocalDateTime.now().toString().replace("T", " ").substring(0, 16),
                    NotificationType.BOOKING_CONFIRMATION
            );
        } catch (Exception ignored) {}

        return ResponseEntity.ok(ApiResponse.ok("Vehicle Entry Confirmed for Bay " + booking.getSlot().getSlotNumber()));
    }

    /**
     * Confirm vehicle physical exit at parking gate
     */
    @PostMapping("/exit/{ref}")
    @Transactional
    public ResponseEntity<ApiResponse> confirmVehicleExit(@PathVariable String ref) {
        Booking booking = bookingRepository.findByBookingReference(ref.trim())
                .orElseThrow(() -> new ResourceNotFoundException("Booking reference not found: " + ref));

        if (booking.getBookingStatus() == BookingStatus.CANCELLED) {
            throw new BadRequestException("Denied: Booking is cancelled.");
        }
        if (booking.getExitTime() != null) {
            throw new BadRequestException("Vehicle has already checked out at: " + booking.getExitTime());
        }

        booking.setExitTime(LocalDateTime.now());
        booking.setBookingStatus(BookingStatus.COMPLETED);
        bookingRepository.save(booking);

        try {
            notificationService.createNotification(
                    booking.getUser(),
                    "Parking Session Completed",
                    "Vehicle " + booking.getVehicle().getVehicleNumber() + " exited at " + LocalDateTime.now().toString().replace("T", " ").substring(0, 16) + ". Thank you for choosing ParkEase!",
                    NotificationType.BOOKING_CONFIRMATION
            );
        } catch (Exception ignored) {}

        return ResponseEntity.ok(ApiResponse.ok("Vehicle Exit Confirmed. Session Completed."));
    }

    /**
     * Get active vehicles currently inside the garage (checked in, not checked out)
     */
    @GetMapping("/active-vehicles")
    public ResponseEntity<List<BookingResponse>> getActiveParkedVehicles() {
        List<BookingResponse> active = bookingRepository.findAll().stream()
                .filter(b -> b.getEntryTime() != null && b.getExitTime() == null && b.getBookingStatus() == BookingStatus.CONFIRMED)
                .map(this::convertToResponse)
                .collect(Collectors.toList());

        return ResponseEntity.ok(active);
    }

    private BookingResponse convertToResponse(Booking b) {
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
        dto.setPaymentStatus("COMPLETED");
        return dto;
    }
}
