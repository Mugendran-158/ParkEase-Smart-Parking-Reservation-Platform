package com.parkease.service;

import com.parkease.dto.LocationCreateUpdateRequest;
import com.parkease.dto.ParkingLocationDto;

import java.time.LocalDateTime;
import java.util.List;

public interface ParkingLocationService {

    List<ParkingLocationDto> getLocations(String city, String search, String vehicleType, LocalDateTime startTime, LocalDateTime endTime);

    ParkingLocationDto getLocationById(Long id, LocalDateTime startTime, LocalDateTime endTime);

    ParkingLocationDto createLocation(LocationCreateUpdateRequest request);

    ParkingLocationDto updateLocation(Long id, LocationCreateUpdateRequest request);

    void deleteOrDeactivateLocation(Long id);
}
