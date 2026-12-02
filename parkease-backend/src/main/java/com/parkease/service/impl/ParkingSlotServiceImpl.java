package com.parkease.service.impl;

import com.parkease.dto.ParkingSlotDto;
import com.parkease.dto.SlotCreateUpdateRequest;
import com.parkease.entity.ParkingLocation;
import com.parkease.entity.ParkingSlot;
import com.parkease.exception.ResourceNotFoundException;
import com.parkease.repository.BookingRepository;
import com.parkease.repository.ParkingLocationRepository;
import com.parkease.repository.ParkingSlotRepository;
import com.parkease.service.ParkingSlotService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ParkingSlotServiceImpl implements ParkingSlotService {

    private final ParkingSlotRepository slotRepository;
    private final ParkingLocationRepository locationRepository;
    private final BookingRepository bookingRepository;

    public ParkingSlotServiceImpl(ParkingSlotRepository slotRepository,
                                  ParkingLocationRepository locationRepository,
                                  BookingRepository bookingRepository) {
        this.slotRepository = slotRepository;
        this.locationRepository = locationRepository;
        this.bookingRepository = bookingRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public List<ParkingSlotDto> getSlotsForLocation(Long locationId, LocalDateTime startTime, LocalDateTime endTime, String vehicleType) {
        if (!locationRepository.existsById(locationId)) {
            throw new ResourceNotFoundException("Parking location not found with id: " + locationId);
        }

        List<ParkingSlot> slots = slotRepository.findByLocationIdAndActiveTrue(locationId);

        if (vehicleType != null && !vehicleType.isBlank()) {
            slots = slots.stream()
                    .filter(s -> s.getVehicleType().equalsIgnoreCase(vehicleType))
                    .collect(Collectors.toList());
        }

        LocalDateTime checkStart = startTime != null ? startTime : LocalDateTime.now();
        LocalDateTime checkEnd = endTime != null ? endTime : checkStart.plusHours(2);

        List<Long> bookedSlotIds = bookingRepository.findBookedSlotIdsForLocationAndInterval(
                locationId, checkStart, checkEnd
        );

        return slots.stream()
                .map(slot -> {
                    boolean isAvailable = !bookedSlotIds.contains(slot.getId());
                    return new ParkingSlotDto(
                            slot.getId(),
                            slot.getLocation().getId(),
                            slot.getLocation().getName(),
                            slot.getSlotNumber(),
                            slot.getVehicleType(),
                            slot.getPricePerHour(),
                            slot.getActive(),
                            isAvailable
                    );
                })
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public boolean checkSlotAvailability(Long slotId, LocalDateTime startTime, LocalDateTime endTime) {
        ParkingSlot slot = slotRepository.findById(slotId)
                .orElseThrow(() -> new ResourceNotFoundException("Parking slot not found with id: " + slotId));

        if (Boolean.FALSE.equals(slot.getActive())) {
            return false;
        }

        LocalDateTime checkStart = startTime != null ? startTime : LocalDateTime.now();
        LocalDateTime checkEnd = endTime != null ? endTime : checkStart.plusHours(2);

        long conflicts = bookingRepository.countOverlappingBookings(slotId, checkStart, checkEnd);
        return conflicts == 0;
    }

    @Override
    @Transactional
    public ParkingSlotDto addSlot(Long locationId, SlotCreateUpdateRequest request) {
        ParkingLocation location = locationRepository.findById(locationId)
                .orElseThrow(() -> new ResourceNotFoundException("Location not found with id: " + locationId));

        ParkingSlot slot = new ParkingSlot(
                location,
                request.getSlotNumber().trim().toUpperCase(),
                request.getVehicleType().toUpperCase(),
                request.getPricePerHour()
        );
        slot.setActive(request.getActive() != null ? request.getActive() : true);

        ParkingSlot saved = slotRepository.save(slot);
        return new ParkingSlotDto(
                saved.getId(),
                location.getId(),
                location.getName(),
                saved.getSlotNumber(),
                saved.getVehicleType(),
                saved.getPricePerHour(),
                saved.getActive(),
                true
        );
    }

    @Override
    @Transactional
    public ParkingSlotDto updateSlot(Long slotId, SlotCreateUpdateRequest request) {
        ParkingSlot slot = slotRepository.findById(slotId)
                .orElseThrow(() -> new ResourceNotFoundException("Slot not found with id: " + slotId));

        slot.setSlotNumber(request.getSlotNumber().trim().toUpperCase());
        slot.setVehicleType(request.getVehicleType().toUpperCase());
        slot.setPricePerHour(request.getPricePerHour());
        if (request.getActive() != null) {
            slot.setActive(request.getActive());
        }

        ParkingSlot updated = slotRepository.save(slot);
        return new ParkingSlotDto(
                updated.getId(),
                updated.getLocation().getId(),
                updated.getLocation().getName(),
                updated.getSlotNumber(),
                updated.getVehicleType(),
                updated.getPricePerHour(),
                updated.getActive(),
                true
        );
    }

    @Override
    @Transactional
    public void deleteOrDeactivateSlot(Long slotId) {
        ParkingSlot slot = slotRepository.findById(slotId)
                .orElseThrow(() -> new ResourceNotFoundException("Slot not found with id: " + slotId));

        // Soft delete / deactivation
        slot.setActive(false);
        slotRepository.save(slot);
    }
}
