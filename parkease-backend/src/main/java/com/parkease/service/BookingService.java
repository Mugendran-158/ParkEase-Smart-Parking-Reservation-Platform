package com.parkease.service;

import com.parkease.dto.AdminStatsDto;
import com.parkease.dto.BookingRequest;
import com.parkease.dto.BookingResponse;
import com.parkease.dto.CustomerDashboardStatsDto;
import com.parkease.entity.BookingStatus;

import java.util.List;

public interface BookingService {

    BookingResponse createBooking(String userEmail, BookingRequest request);

    List<BookingResponse> getMyBookings(String userEmail);

    BookingResponse getBookingById(Long id, String userEmail, boolean isAdmin);

    BookingResponse cancelBooking(Long id, String userEmail);

    List<BookingResponse> searchBookingsAdmin(BookingStatus status, Long locationId, String search);

    AdminStatsDto getAdminDashboardStats();

    CustomerDashboardStatsDto getCustomerDashboardStats(String userEmail);
}
