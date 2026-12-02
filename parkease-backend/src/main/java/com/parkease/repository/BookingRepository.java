package com.parkease.repository;

import com.parkease.entity.Booking;
import com.parkease.entity.BookingStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {

    Optional<Booking> findByBookingReference(String bookingReference);

    List<Booking> findByUserIdOrderByCreatedAtDesc(Long userId);

    List<Booking> findAllByOrderByCreatedAtDesc();

    // Conflict detection query: returns count of overlapping confirmed bookings for a slot
    @Query("SELECT COUNT(b) FROM Booking b WHERE b.slot.id = :slotId " +
           "AND b.bookingStatus = com.parkease.entity.BookingStatus.CONFIRMED " +
           "AND b.startTime < :endTime AND b.endTime > :startTime")
    long countOverlappingBookings(@Param("slotId") Long slotId,
                                 @Param("startTime") LocalDateTime startTime,
                                 @Param("endTime") LocalDateTime endTime);

    // Get list of booked slot IDs for a specific location in the requested interval
    @Query("SELECT DISTINCT b.slot.id FROM Booking b WHERE b.slot.location.id = :locationId " +
           "AND b.bookingStatus = com.parkease.entity.BookingStatus.CONFIRMED " +
           "AND b.startTime < :endTime AND b.endTime > :startTime")
    List<Long> findBookedSlotIdsForLocationAndInterval(@Param("locationId") Long locationId,
                                                      @Param("startTime") LocalDateTime startTime,
                                                      @Param("endTime") LocalDateTime endTime);

    // Admin filter query
    @Query("SELECT b FROM Booking b WHERE " +
           "(:status IS NULL OR b.bookingStatus = :status) " +
           "AND (:locationId IS NULL OR b.slot.location.id = :locationId) " +
           "AND (:search IS NULL OR LOWER(b.bookingReference) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "     OR LOWER(b.user.fullName) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "     OR LOWER(b.user.email) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "     OR LOWER(b.vehicle.vehicleNumber) LIKE LOWER(CONCAT('%', :search, '%'))) " +
           "ORDER BY b.createdAt DESC")
    List<Booking> searchBookingsAdmin(@Param("status") BookingStatus status,
                                     @Param("locationId") Long locationId,
                                     @Param("search") String search);

    long countByBookingStatus(BookingStatus status);

    @Query("SELECT COALESCE(SUM(b.totalAmount), 0) FROM Booking b WHERE b.bookingStatus IN (com.parkease.entity.BookingStatus.CONFIRMED, com.parkease.entity.BookingStatus.COMPLETED)")
    BigDecimal calculateTotalRevenue();

    // User dashboard counts
    long countByUserIdAndBookingStatus(Long userId, BookingStatus status);

    @Query("SELECT COUNT(b) FROM Booking b WHERE b.user.id = :userId AND b.bookingStatus = com.parkease.entity.BookingStatus.CONFIRMED AND b.startTime > CURRENT_TIMESTAMP")
    long countUpcomingBookingsByUser(@Param("userId") Long userId);
}
