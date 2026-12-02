package com.parkease.controller;

import com.parkease.dto.ApiResponse;
import com.parkease.dto.ParkingSlotDto;
import com.parkease.dto.SlotCreateUpdateRequest;
import com.parkease.service.ParkingSlotService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
public class ParkingSlotController {

    private final ParkingSlotService slotService;

    public ParkingSlotController(ParkingSlotService slotService) {
        this.slotService = slotService;
    }

    // Public: List slots of a location with dynamic availability calculation
    @GetMapping("/api/locations/{id}/slots")
    public ResponseEntity<List<ParkingSlotDto>> getSlotsForLocation(
            @PathVariable Long id,
            @RequestParam(required = false) String vehicleType,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startTime,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endTime) {

        List<ParkingSlotDto> slots = slotService.getSlotsForLocation(id, startTime, endTime, vehicleType);
        return ResponseEntity.ok(slots);
    }

    // Public: Check specific slot availability for time window
    @GetMapping("/api/slots/{id}/availability")
    public ResponseEntity<Map<String, Object>> checkAvailability(
            @PathVariable Long id,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startTime,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endTime) {

        boolean isAvailable = slotService.checkSlotAvailability(id, startTime, endTime);
        Map<String, Object> response = new HashMap<>();
        response.put("slotId", id);
        response.put("available", isAvailable);
        response.put("startTime", startTime);
        response.put("endTime", endTime);
        return ResponseEntity.ok(response);
    }

    // Admin: Add slot to location
    @PostMapping("/api/admin/locations/{id}/slots")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<ParkingSlotDto> addSlot(@PathVariable Long id,
                                                  @Valid @RequestBody SlotCreateUpdateRequest request) {
        ParkingSlotDto slot = slotService.addSlot(id, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(slot);
    }

    // Admin: Update slot
    @PutMapping("/api/admin/slots/{id}")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<ParkingSlotDto> updateSlot(@PathVariable Long id,
                                                    @Valid @RequestBody SlotCreateUpdateRequest request) {
        ParkingSlotDto slot = slotService.updateSlot(id, request);
        return ResponseEntity.ok(slot);
    }

    // Admin: Deactivate slot
    @DeleteMapping("/api/admin/slots/{id}")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<ApiResponse> deleteSlot(@PathVariable Long id) {
        slotService.deleteOrDeactivateSlot(id);
        return ResponseEntity.ok(ApiResponse.ok("Parking slot successfully deactivated"));
    }
}
