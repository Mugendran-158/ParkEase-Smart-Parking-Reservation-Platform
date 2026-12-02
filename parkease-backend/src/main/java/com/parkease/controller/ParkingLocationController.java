package com.parkease.controller;

import com.parkease.dto.ApiResponse;
import com.parkease.dto.LocationCreateUpdateRequest;
import com.parkease.dto.ParkingLocationDto;
import com.parkease.service.ParkingLocationService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
public class ParkingLocationController {

    private final ParkingLocationService locationService;

    public ParkingLocationController(ParkingLocationService locationService) {
        this.locationService = locationService;
    }

    // Public: Find & Browse Locations
    @GetMapping("/api/locations")
    public ResponseEntity<List<ParkingLocationDto>> getLocations(
            @RequestParam(required = false) String city,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String vehicleType,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startTime,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endTime) {

        List<ParkingLocationDto> locations = locationService.getLocations(city, search, vehicleType, startTime, endTime);
        return ResponseEntity.ok(locations);
    }

    // Public: Get location details with slot availability
    @GetMapping("/api/locations/{id}")
    public ResponseEntity<ParkingLocationDto> getLocationById(
            @PathVariable Long id,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startTime,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endTime) {

        ParkingLocationDto location = locationService.getLocationById(id, startTime, endTime);
        return ResponseEntity.ok(location);
    }

    // Admin: Create parking location
    @PostMapping("/api/admin/locations")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<ParkingLocationDto> createLocation(@Valid @RequestBody LocationCreateUpdateRequest request) {
        ParkingLocationDto created = locationService.createLocation(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    // Admin: Update parking location
    @PutMapping("/api/admin/locations/{id}")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<ParkingLocationDto> updateLocation(@PathVariable Long id,
                                                            @Valid @RequestBody LocationCreateUpdateRequest request) {
        ParkingLocationDto updated = locationService.updateLocation(id, request);
        return ResponseEntity.ok(updated);
    }

    // Admin: Delete / Deactivate location
    @DeleteMapping("/api/admin/locations/{id}")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<ApiResponse> deleteLocation(@PathVariable Long id) {
        locationService.deleteOrDeactivateLocation(id);
        return ResponseEntity.ok(ApiResponse.ok("Parking location successfully deactivated"));
    }
}
