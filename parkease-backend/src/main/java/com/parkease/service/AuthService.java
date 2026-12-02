package com.parkease.service;

import com.parkease.dto.AuthRequest;
import com.parkease.dto.AuthResponse;
import com.parkease.dto.RegisterRequest;
import com.parkease.dto.UpdateProfileRequest;
import com.parkease.dto.UserDto;
import com.parkease.dto.VehicleDto;

public interface AuthService {

    AuthResponse register(RegisterRequest request);

    AuthResponse login(AuthRequest request);

    UserDto getCurrentUser(String email);

    UserDto updateProfile(String email, UpdateProfileRequest request);

    VehicleDto addVehicle(String email, VehicleDto vehicleDto);
}
