package com.example.service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.dto.AdminDashboardStatsResponse;
import com.example.entity.Booking;
import com.example.entity.Showtime;
import com.example.repository.BookingRepository;
import com.example.repository.MovieRepository;

@Service
public class AdminDashboardService {

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private MovieRepository movieRepository;

    public AdminDashboardStatsResponse.RecentBookingDTO searchBookingById(Integer id) {
        return bookingRepository.findByIdWithDetails(id)
                .map(this::toRecentDTO)
                .orElse(null);
    }

    public AdminDashboardStatsResponse getDashboardStats() {
        BigDecimal totalRevenue = bookingRepository.calculateTotalRevenue();
        if (totalRevenue == null) totalRevenue = BigDecimal.ZERO;

        Long totalTickets = bookingRepository.countTotalPaidTickets();
        
        // Đếm phim đang có suất chiếu hoặc phim mới chưa xóa
        Long activeMoviesCount = (long) movieRepository.findActiveMoviesForAdmin(LocalDate.now()).size();

        List<Booking> recentBookings = bookingRepository.findTop10RecentBookings();
        List<AdminDashboardStatsResponse.RecentBookingDTO> recentDTOs = recentBookings.stream()
                .limit(10)
                .map(this::toRecentDTO)
                .collect(Collectors.toList());

        return new AdminDashboardStatsResponse(
                totalRevenue,
                totalTickets,
                activeMoviesCount,
                recentDTOs
        );
    }

    private AdminDashboardStatsResponse.RecentBookingDTO toRecentDTO(Booking b) {
        Showtime s = b.getShowtime();
        String showtimeInfo = s.getStart_time() + ", " + s.getShow_date();
        
        String customerName = "Khách vãng lai";
        if (b.getUser() != null) {
            customerName = b.getUser().getFull_name();
        }

        return new AdminDashboardStatsResponse.RecentBookingDTO(
                b.getBooking_id(),
                customerName,
                s.getMovie().getTitle(),
                showtimeInfo,
                b.getTotal_price(),
                b.getStatus()
        );
    }
}
