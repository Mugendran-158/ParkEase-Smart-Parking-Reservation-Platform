package com.parkease.controller;

import com.parkease.dto.AdminStatsDto;
import com.parkease.dto.ApiResponse;
import com.parkease.dto.BookingResponse;
import com.parkease.dto.UserDto;
import com.parkease.entity.BookingStatus;
import com.parkease.entity.Role;
import com.parkease.entity.User;
import com.parkease.exception.ResourceNotFoundException;
import com.parkease.repository.UserRepository;
import com.parkease.repository.VehicleRepository;
import com.parkease.service.BookingService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasAuthority('ROLE_ADMIN')")
public class AdminController {

    private final BookingService bookingService;
    private final UserRepository userRepository;
    private final VehicleRepository vehicleRepository;

    public AdminController(BookingService bookingService,
                           UserRepository userRepository,
                           VehicleRepository vehicleRepository) {
        this.bookingService = bookingService;
        this.userRepository = userRepository;
        this.vehicleRepository = vehicleRepository;
    }

    // Admin: Dashboard stats and analytics
    @GetMapping("/dashboard/stats")
    public ResponseEntity<AdminStatsDto> getDashboardStats() {
        AdminStatsDto stats = bookingService.getAdminDashboardStats();
        return ResponseEntity.ok(stats);
    }

    // Admin: List and search all bookings
    @GetMapping("/bookings")
    public ResponseEntity<List<BookingResponse>> getAllBookings(
            @RequestParam(required = false) BookingStatus status,
            @RequestParam(required = false) Long locationId,
            @RequestParam(required = false) String search) {

        List<BookingResponse> bookings = bookingService.searchBookingsAdmin(status, locationId, search);
        return ResponseEntity.ok(bookings);
    }

    // Admin: View specific booking
    @GetMapping("/bookings/{id}")
    public ResponseEntity<BookingResponse> getBookingById(@PathVariable Long id) {
        BookingResponse booking = bookingService.getBookingById(id, "", true);
        return ResponseEntity.ok(booking);
    }

    // Admin: Manage registered customers
    @GetMapping("/customers")
    public ResponseEntity<List<UserDto>> getCustomers(
            @RequestParam(required = false) String search) {

        List<User> customers = userRepository.findByRole(Role.ROLE_CUSTOMER);

        List<UserDto> dtoList = customers.stream()
                .filter(u -> search == null || search.isBlank() ||
                        u.getFullName().toLowerCase().contains(search.toLowerCase()) ||
                        u.getEmail().toLowerCase().contains(search.toLowerCase()) ||
                        u.getPhone().contains(search))
                .map(u -> new UserDto(
                        u.getId(),
                        u.getFullName(),
                        u.getEmail(),
                        u.getPhone(),
                        u.getRole().name(),
                        u.getActive(),
                        u.getCreatedAt(),
                        vehicleRepository.findByUserId(u.getId()).stream()
                                .map(v -> new com.parkease.dto.VehicleDto(v.getId(), v.getVehicleNumber(), v.getVehicleType()))
                                .collect(Collectors.toList())
                ))
                .collect(Collectors.toList());

        return ResponseEntity.ok(dtoList);
    }

    // Admin: Toggle customer account active status
    @PatchMapping("/customers/{id}/status")
    public ResponseEntity<ApiResponse> toggleCustomerStatus(@PathVariable Long id, @RequestBody Map<String, Boolean> body) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with id: " + id));

        Boolean active = body.get("active");
        if (active != null) {
            user.setActive(active);
            userRepository.save(user);
        }

        return ResponseEntity.ok(ApiResponse.ok("Customer account status updated successfully"));
    }
}
