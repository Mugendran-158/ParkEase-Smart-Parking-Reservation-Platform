package com.parkease.controller;

import com.parkease.dto.CustomerDashboardStatsDto;
import com.parkease.dto.UpdateProfileRequest;
import com.parkease.dto.UserDto;
import com.parkease.dto.VehicleDto;
import com.parkease.service.AuthService;
import com.parkease.service.BookingService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final AuthService authService;
    private final BookingService bookingService;

    public UserController(AuthService authService, BookingService bookingService) {
        this.authService = authService;
        this.bookingService = bookingService;
    }

    @GetMapping("/me")
    public ResponseEntity<UserDto> getProfile(@AuthenticationPrincipal UserDetails userDetails) {
        UserDto user = authService.getCurrentUser(userDetails.getUsername());
        return ResponseEntity.ok(user);
    }

    @PutMapping("/me")
    public ResponseEntity<UserDto> updateProfile(@AuthenticationPrincipal UserDetails userDetails,
                                                 @Valid @RequestBody UpdateProfileRequest request) {
        UserDto updated = authService.updateProfile(userDetails.getUsername(), request);
        return ResponseEntity.ok(updated);
    }

    @PostMapping("/vehicles")
    public ResponseEntity<VehicleDto> addVehicle(@AuthenticationPrincipal UserDetails userDetails,
                                                 @Valid @RequestBody VehicleDto vehicleDto) {
        VehicleDto saved = authService.addVehicle(userDetails.getUsername(), vehicleDto);
        return ResponseEntity.ok(saved);
    }

    @GetMapping("/dashboard/stats")
    public ResponseEntity<CustomerDashboardStatsDto> getDashboardStats(@AuthenticationPrincipal UserDetails userDetails) {
        CustomerDashboardStatsDto stats = bookingService.getCustomerDashboardStats(userDetails.getUsername());
        return ResponseEntity.ok(stats);
    }
}
