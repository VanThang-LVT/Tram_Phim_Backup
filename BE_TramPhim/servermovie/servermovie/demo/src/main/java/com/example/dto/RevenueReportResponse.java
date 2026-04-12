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
public class RevenueReportResponse {
    private BigDecimal totalRevenue;
    private Long totalTickets;
    private Double occupancyRate;
    private List<ChartDataDTO> chartData;
    private List<TopMovieDTO> topMovies;

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ChartDataDTO {
        private String label;
        private BigDecimal value;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TopMovieDTO {
        private Integer movieId;
        private String title;
        private Long ticketsCount;
        private BigDecimal revenue;
        private Double revenuePercentage;
        private String posterUrl;
    }
}
