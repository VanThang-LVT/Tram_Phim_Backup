package com.example.dto;

import java.math.BigDecimal;
import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class AdminDashboardStatsResponse {
    private BigDecimal totalRevenue;
    private Long totalTickets;
    private Long activeMoviesCount;
    private List<RecentBookingDTO> recentBookings;
    
    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RecentBookingDTO {
        private Integer bookingId;
        private String customerName;
        private String movieTitle;
        private String showtimeInfo;
        private BigDecimal total;
        private String status;
    }
}
