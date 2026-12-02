package com.parkease;

import com.parkease.dto.AuthRequest;
import com.parkease.dto.AuthResponse;
import com.parkease.dto.RegisterRequest;
import com.parkease.entity.Role;
import com.parkease.entity.User;
import com.parkease.exception.BadRequestException;
import com.parkease.repository.UserRepository;
import com.parkease.repository.VehicleRepository;
import com.parkease.security.CustomUserDetails;
import com.parkease.security.JwtUtils;
import com.parkease.service.impl.AuthServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private VehicleRepository vehicleRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private AuthenticationManager authenticationManager;

    private JwtUtils jwtUtils;

    private AuthServiceImpl authService;

    private User sampleUser;

    @BeforeEach
    void setUp() {
        jwtUtils = new JwtUtils();
        ReflectionTestUtils.setField(jwtUtils, "jwtSecret", "404E635266556A586E3272357538782F413F4428472B4B6250645367566B5970");
        ReflectionTestUtils.setField(jwtUtils, "jwtExpirationMs", 3600000L);

        authService = new AuthServiceImpl(userRepository, vehicleRepository, passwordEncoder, authenticationManager, jwtUtils);

        sampleUser = new User("Test User", "test@example.com", "+1234567890", "encodedPassword", Role.ROLE_CUSTOMER);
        sampleUser.setId(10L);
    }

    @Test
    @DisplayName("Should successfully register a new customer")
    void testRegisterSuccess() {
        RegisterRequest req = new RegisterRequest("Test User", "test@example.com", "+1234567890", "Password@123", "KA-01-XX-1111", "CAR");

        when(userRepository.existsByEmail("test@example.com")).thenReturn(false);
        when(passwordEncoder.encode("Password@123")).thenReturn("encodedPassword");
        when(userRepository.save(any(User.class))).thenReturn(sampleUser);

        AuthResponse resp = authService.register(req);

        assertNotNull(resp);
        assertNotNull(resp.getToken());
        assertEquals("test@example.com", resp.getEmail());
        assertEquals("ROLE_CUSTOMER", resp.getRole());
        verify(userRepository, times(1)).save(any(User.class));
        verify(vehicleRepository, times(1)).save(any());
    }

    @Test
    @DisplayName("Should reject registration when email already exists")
    void testRegisterDuplicateEmail() {
        RegisterRequest req = new RegisterRequest("Test User", "test@example.com", "+1234567890", "Password@123", "KA-01-XX-1111", "CAR");

        when(userRepository.existsByEmail("test@example.com")).thenReturn(true);

        BadRequestException ex = assertThrows(BadRequestException.class, () -> authService.register(req));
        assertTrue(ex.getMessage().contains("already registered"));
        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    @DisplayName("Should authenticate and login valid customer")
    void testLoginSuccess() {
        AuthRequest req = new AuthRequest("test@example.com", "Password@123");
        CustomUserDetails userDetails = CustomUserDetails.build(sampleUser);
        Authentication auth = new UsernamePasswordAuthenticationToken(userDetails, null, userDetails.getAuthorities());

        when(authenticationManager.authenticate(any(UsernamePasswordAuthenticationToken.class))).thenReturn(auth);
        when(userRepository.findByEmail("test@example.com")).thenReturn(Optional.of(sampleUser));

        AuthResponse resp = authService.login(req);

        assertNotNull(resp);
        assertNotNull(resp.getToken());
        assertEquals("test@example.com", resp.getEmail());
        assertTrue(jwtUtils.validateJwtToken(resp.getToken()));
    }

    @Test
    @DisplayName("Should reject login with invalid credentials")
    void testLoginInvalidCredentials() {
        AuthRequest req = new AuthRequest("test@example.com", "WrongPassword");

        when(authenticationManager.authenticate(any(UsernamePasswordAuthenticationToken.class)))
                .thenThrow(new BadCredentialsException("Bad credentials"));

        assertThrows(BadCredentialsException.class, () -> authService.login(req));
    }
}
