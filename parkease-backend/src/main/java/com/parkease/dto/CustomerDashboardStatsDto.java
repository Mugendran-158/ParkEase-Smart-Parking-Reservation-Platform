package com.parkease.dto;

import java.util.List;

public class CustomerDashboardStatsDto {

    private long totalBookings;
    private long upcomingBookings;
    private long completedBookings;
    private long cancelledBookings;
    private double totalSpent;
    private List<BookingResponse> recentBookings;

    public CustomerDashboardStatsDto() {
    }

    public CustomerDashboardStatsDto(long totalBookings, long upcomingBookings, long completedBookings, long cancelledBookings, double totalSpent, List<BookingResponse> recentBookings) {
        this.totalBookings = totalBookings;
        this.upcomingBookings = upcomingBookings;
        this.completedBookings = completedBookings;
        this.cancelledBookings = cancelledBookings;
        this.totalSpent = totalSpent;
        this.recentBookings = recentBookings;
    }

    public CustomerDashboardStatsDto(long totalBookings, long upcomingBookings, long completedBookings, long cancelledBookings, List<BookingResponse> recentBookings) {
        this(totalBookings, upcomingBookings, completedBookings, cancelledBookings, 0.0, recentBookings);
    }

    public double getTotalSpent() {
        return totalSpent;
    }

    public void setTotalSpent(double totalSpent) {
        this.totalSpent = totalSpent;
    }

    public long getTotalBookings() {
        return totalBookings;
    }

    public void setTotalBookings(long totalBookings) {
        this.totalBookings = totalBookings;
    }

    public long getUpcomingBookings() {
        return upcomingBookings;
    }

    public void setUpcomingBookings(long upcomingBookings) {
        this.upcomingBookings = upcomingBookings;
    }

    public long getCompletedBookings() {
        return completedBookings;
    }

    public void setCompletedBookings(long completedBookings) {
        this.completedBookings = completedBookings;
    }

    public long getCancelledBookings() {
        return cancelledBookings;
    }

    public void setCancelledBookings(long cancelledBookings) {
        this.cancelledBookings = cancelledBookings;
    }

    public List<BookingResponse> getRecentBookings() {
        return recentBookings;
    }

    public void setRecentBookings(List<BookingResponse> recentBookings) {
        this.recentBookings = recentBookings;
    }
}
