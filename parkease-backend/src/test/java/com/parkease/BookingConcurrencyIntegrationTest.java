package com.parkease;

import com.parkease.dto.BookingRequest;
import com.parkease.entity.*;
import com.parkease.repository.*;
import com.parkease.service.BookingService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

import static org.junit.jupiter.api.Assertions.assertEquals;

@SpringBootTest
@ActiveProfiles("test")
class BookingConcurrencyIntegrationTest {

    @Autowired
    private BookingService bookingService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ParkingLocationRepository locationRepository;

    @Autowired
    private com.parkease.repository.ReviewRepository reviewRepository;

    @Autowired
    private ParkingSlotRepository slotRepository;

    @Autowired
    private BookingRepository bookingRepository;

    private Long testSlotId;
    private User user1;
    private User user2;

    @BeforeEach
    void setupDatabase() {
        bookingRepository.deleteAll();
        reviewRepository.deleteAll();
        slotRepository.deleteAll();
        locationRepository.deleteAll();

        // Create 2 test users
        user1 = userRepository.findByEmail("concurrent1@test.com").orElseGet(() ->
                userRepository.save(new User("User One", "concurrent1@test.com", "+1111111111", "pass", Role.ROLE_CUSTOMER)));

        user2 = userRepository.findByEmail("concurrent2@test.com").orElseGet(() ->
                userRepository.save(new User("User Two", "concurrent2@test.com", "+2222222222", "pass", Role.ROLE_CUSTOMER)));

        // Create location and 1 slot
        ParkingLocation location = locationRepository.save(new ParkingLocation(
                "Concurrency Test Mall", "123 Test St", "Bengaluru", "Desc", "123", "CCTV"
        ));

        ParkingSlot slot = slotRepository.save(new ParkingSlot(
                location, "TEST-SLOT-1", "CAR", new BigDecimal("50.00")
        ));
        testSlotId = slot.getId();
    }

    @Test
    @DisplayName("Concurrency test: Two simultaneous booking attempts for same slot interval must allow only 1 booking")
    void testConcurrentBookingAttemptsPreventDoubleBooking() throws InterruptedException {
        int threadCount = 2;
        ExecutorService executor = Executors.newFixedThreadPool(threadCount);
        CountDownLatch startLatch = new CountDownLatch(1);
        CountDownLatch doneLatch = new CountDownLatch(threadCount);

        AtomicInteger successCount = new AtomicInteger(0);
        AtomicInteger failureCount = new AtomicInteger(0);

        LocalDateTime start = LocalDateTime.now().plusDays(2).withHour(10).withMinute(0);
        LocalDateTime end = start.plusHours(2);

        // Thread 1
        executor.submit(() -> {
            try {
                startLatch.await(); // Synchronize start
                BookingRequest req = new BookingRequest(testSlotId, "KA-01-AA-1111", "CAR", start, end);
                bookingService.createBooking("concurrent1@test.com", req);
                successCount.incrementAndGet();
            } catch (Exception e) {
                failureCount.incrementAndGet();
            } finally {
                doneLatch.countDown();
            }
        });

        // Thread 2 (exact same interval & slot)
        executor.submit(() -> {
            try {
                startLatch.await(); // Synchronize start
                BookingRequest req = new BookingRequest(testSlotId, "KA-02-BB-2222", "CAR", start, end);
                bookingService.createBooking("concurrent2@test.com", req);
                successCount.incrementAndGet();
            } catch (Exception e) {
                failureCount.incrementAndGet();
            } finally {
                doneLatch.countDown();
            }
        });

        // Fire both threads simultaneously
        startLatch.countDown();
        doneLatch.await(10, TimeUnit.SECONDS);
        executor.shutdown();

        // Exactly one should succeed, and one should fail due to conflict detection!
        assertEquals(1, successCount.get(), "Exactly one booking should succeed");
        assertEquals(1, failureCount.get(), "Exactly one booking should fail due to double-booking prevention");

        long dbBookingCount = bookingRepository.countOverlappingBookings(testSlotId, start, end);
        assertEquals(1, dbBookingCount, "Database must only record exactly 1 booking for this interval");
    }
}
