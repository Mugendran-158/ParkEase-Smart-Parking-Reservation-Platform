package com.parkease.service.impl;

import com.parkease.dto.*;
import com.parkease.entity.Role;
import com.parkease.entity.User;
import com.parkease.entity.Vehicle;
import com.parkease.exception.BadRequestException;
import com.parkease.exception.ResourceNotFoundException;
import com.parkease.repository.UserRepository;
import com.parkease.repository.VehicleRepository;
import com.parkease.security.JwtUtils;
import com.parkease.service.AuthService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final VehicleRepository vehicleRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtUtils jwtUtils;

    public AuthServiceImpl(UserRepository userRepository,
                           VehicleRepository vehicleRepository,
                           PasswordEncoder passwordEncoder,
                           AuthenticationManager authenticationManager,
                           JwtUtils jwtUtils) {
        this.userRepository = userRepository;
        this.vehicleRepository = vehicleRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtUtils = jwtUtils;
    }

    @Override
    @Transactional
    public AuthResponse register(RegisterRequest request) {
        // 1. Check if email is already taken
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("Error: Email is already registered!");
        }

        // 2. Create User entity with hashed password
        User user = new User(
                request.getFullName(),
                request.getEmail(),
                request.getPhone(),
                passwordEncoder.encode(request.getPassword()),
                Role.ROLE_CUSTOMER
        );

        User savedUser = userRepository.save(user);

        // 3. Register user's vehicle
        if (request.getVehicleNumber() != null && !request.getVehicleNumber().isBlank()) {
            Vehicle vehicle = new Vehicle(
                    savedUser,
                    request.getVehicleNumber().trim().toUpperCase(),
                    request.getVehicleType() != null ? request.getVehicleType().toUpperCase() : "CAR"
            );
            vehicleRepository.save(vehicle);
        }

        // 4. Generate JWT token
        String jwtToken = jwtUtils.generateTokenFromEmail(
                savedUser.getEmail(),
                savedUser.getId(),
                savedUser.getFullName(),
                savedUser.getRole().name()
        );

        return new AuthResponse(
                jwtToken,
                savedUser.getId(),
                savedUser.getFullName(),
                savedUser.getEmail(),
                savedUser.getRole().name()
        );
    }

    @Override
    public AuthResponse login(AuthRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + request.getEmail()));

        if (Boolean.FALSE.equals(user.getActive())) {
            throw new BadRequestException("Your account has been deactivated. Please contact support.");
        }

        String jwt = jwtUtils.generateJwtToken(authentication);

        return new AuthResponse(
                jwt,
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getRole().name()
        );
    }

    @Override
    @Transactional(readOnly = true)
    public UserDto getCurrentUser(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));

        List<VehicleDto> vehicles = vehicleRepository.findByUserId(user.getId())
                .stream()
                .map(v -> new VehicleDto(v.getId(), v.getVehicleNumber(), v.getVehicleType()))
                .collect(Collectors.toList());

        return new UserDto(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getPhone(),
                user.getRole().name(),
                user.getActive(),
                user.getCreatedAt(),
                vehicles
        );
    }

    @Override
    @Transactional
    public UserDto updateProfile(String email, UpdateProfileRequest request) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));

        user.setFullName(request.getFullName());
        user.setPhone(request.getPhone());

        // Password change logic if requested
        if (request.getNewPassword() != null && !request.getNewPassword().isBlank()) {
            if (request.getCurrentPassword() == null || request.getCurrentPassword().isBlank()) {
                throw new BadRequestException("Current password is required to set a new password");
            }
            if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
                throw new BadRequestException("Current password does not match");
            }
            if (request.getNewPassword().length() < 6) {
                throw new BadRequestException("New password must be at least 6 characters");
            }
            user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        }

        userRepository.save(user);
        return getCurrentUser(email);
    }

    @Override
    @Transactional
    public VehicleDto addVehicle(String email, VehicleDto vehicleDto) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));

        String vehicleNum = vehicleDto.getVehicleNumber().trim().toUpperCase();
        if (vehicleRepository.existsByUserIdAndVehicleNumber(user.getId(), vehicleNum)) {
            throw new BadRequestException("Vehicle " + vehicleNum + " is already registered for your account.");
        }

        Vehicle vehicle = new Vehicle(user, vehicleNum, vehicleDto.getVehicleType().toUpperCase());
        Vehicle saved = vehicleRepository.save(vehicle);

        return new VehicleDto(saved.getId(), saved.getVehicleNumber(), saved.getVehicleType());
    }
}
