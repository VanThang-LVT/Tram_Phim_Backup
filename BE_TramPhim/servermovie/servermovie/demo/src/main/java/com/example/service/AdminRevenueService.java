package com.example.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.dto.RevenueReportResponse;
import com.example.entity.Booking;
import com.example.entity.Movie;
import com.example.entity.Ticket;
import com.example.repository.BookingRepository;
import com.example.repository.ShowtimeRepository;
import com.example.repository.TicketRepository;

@Service
public class AdminRevenueService {

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private ShowtimeRepository showtimeRepository;

    @Autowired
    private TicketRepository ticketRepository;

    public RevenueReportResponse getRevenueReport(String period) {
        LocalDateTime start;
        LocalDateTime end = LocalDateTime.now();
        LocalDate today = LocalDate.now();

        if ("day".equalsIgnoreCase(period)) {
            start = today.atStartOfDay();
            end = today.atTime(LocalTime.MAX);
        } else if ("week".equalsIgnoreCase(period)) {
            start = today.minusDays(6).atStartOfDay();
        } else {
            // Default to month
            start = today.minusDays(29).atStartOfDay();
        }

        BigDecimal totalRevenue = bookingRepository.sumRevenueInRange(start, end);
        if (totalRevenue == null) totalRevenue = BigDecimal.ZERO;

        Long totalTickets = bookingRepository.countTicketsInRange(start, end);
        if (totalTickets == null) totalTickets = 0L;

        Long totalCapacity = showtimeRepository.sumCapacityInRange(start.toLocalDate(), end.toLocalDate());
        if (totalCapacity == null || totalCapacity == 0) totalCapacity = 1L; // Tránh chia cho 0

        Double occupancyRate = (totalTickets * 100.0) / totalCapacity;

        // BIỂU ĐỒ VÀ PHIM HOT
        List<Booking> paidBookings = bookingRepository.findPaidBookingsInRange(start, end);
        
        // 1. Chart Data: Gom nhóm theo ngày
        Map<String, BigDecimal> chartMap = new HashMap<>();
        DateTimeFormatter dtf = DateTimeFormatter.ofPattern("dd/MM");
        
        // Khởi tạo các ngày trong khoảng
        LocalDateTime temp = start;
        while (!temp.isAfter(end)) {
            chartMap.put(temp.format(dtf), BigDecimal.ZERO);
            temp = temp.plusDays(1);
        }

        for (Booking b : paidBookings) {
            String day = b.getCreated_at().format(dtf);
            BigDecimal current = chartMap.getOrDefault(day, BigDecimal.ZERO);
            chartMap.put(day, current.add(b.getTotal_price()));
        }

        List<RevenueReportResponse.ChartDataDTO> chartData = chartMap.entrySet().stream()
                .map(e -> new RevenueReportResponse.ChartDataDTO(e.getKey(), e.getValue()))
                .sorted((a, b) -> a.getLabel().compareTo(b.getLabel())) // Sắp xếp theo ngày
                .collect(Collectors.toList());

        // 2. Top Movies: Nhóm theo Movie dựa trên số vé (Tickets)
        // Lấy toàn bộ tickets từ các bookings này
        List<Integer> bookingIds = paidBookings.stream().map(Booking::getBooking_id).collect(Collectors.toList());
        Map<Integer, MovieStats> movieStatsMap = new HashMap<>();

        if (!bookingIds.isEmpty()) {
            List<Ticket> tickets = ticketRepository.findAllByBookingIdsWithSeat(bookingIds);
            for (Ticket t : tickets) {
                Movie m = t.getBooking().getShowtime().getMovie();
                MovieStats ms = movieStatsMap.computeIfAbsent(m.getMovie_id(), 
                    id -> new MovieStats(m.getMovie_id(), m.getTitle(), m.getPoster_url()));
                ms.tickets++;
                ms.revenue = ms.revenue.add(t.getBooking().getShowtime().getPrice());
            }
        }

        BigDecimal finalTotalRevenue = totalRevenue;
        List<RevenueReportResponse.TopMovieDTO> topMovies = movieStatsMap.values().stream()
                .map(ms -> {
                    Double percentage = 0.0;
                    if (finalTotalRevenue.compareTo(BigDecimal.ZERO) > 0) {
                        percentage = ms.revenue.multiply(new BigDecimal(100))
                            .divide(finalTotalRevenue, 2, RoundingMode.HALF_UP).doubleValue();
                    }
                    return new RevenueReportResponse.TopMovieDTO(
                            ms.movieId, ms.title, ms.tickets, ms.revenue, percentage, ms.posterUrl
                    );
                })
                .sorted((a, b) -> b.getTicketsCount().compareTo(a.getTicketsCount())) // Sắp xếp theo số vé
                .limit(5)
                .collect(Collectors.toList());

        return new RevenueReportResponse(
                totalRevenue,
                totalTickets,
                occupancyRate,
                chartData,
                topMovies
        );
    }

    private static class MovieStats {
        Integer movieId;
        String title;
        String posterUrl;
        Long tickets = 0L;
        BigDecimal revenue = BigDecimal.ZERO;

        MovieStats(Integer id, String t, String p) {
            this.movieId = id;
            this.title = t;
            this.posterUrl = p;
        }
    }
}
