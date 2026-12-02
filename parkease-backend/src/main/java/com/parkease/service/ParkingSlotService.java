package com.parkease.service;

import com.parkease.dto.ParkingSlotDto;
import com.parkease.dto.SlotCreateUpdateRequest;

import java.time.LocalDateTime;
import java.util.List;

public interface ParkingSlotService {

    List<ParkingSlotDto> getSlotsForLocation(Long locationId, LocalDateTime startTime, LocalDateTime endTime, String vehicleType);

    boolean checkSlotAvailability(Long slotId, LocalDateTime startTime, LocalDateTime endTime);

    ParkingSlotDto addSlot(Long locationId, SlotCreateUpdateRequest request);

    ParkingSlotDto updateSlot(Long slotId, SlotCreateUpdateRequest request);

    void deleteOrDeactivateSlot(Long slotId);
}
