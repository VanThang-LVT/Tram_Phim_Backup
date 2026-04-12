package com.example.repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import com.example.entity.Booking;

public interface BookingRepository extends JpaRepository<Booking, Integer> {

    Optional<Booking> findBySepayTransactionId(Long sepayTransactionId);

    @Query("""
            select b from Booking b
            join fetch b.user
            join fetch b.showtime s
            join fetch s.movie m
            join fetch s.room r
            where b.booking_id = :bookingId
            """)
    Optional<Booking> findByIdWithDetails(@Param("bookingId") Integer bookingId);

    @Query("""
            select b from Booking b
            join fetch b.showtime s
            join fetch s.movie m
            join fetch s.room r
            where b.user.user_id = :userId
            order by b.created_at desc
            """)
    List<Booking> findHistoryForUserWithDetails(@Param("userId") Integer userId);

    @Query("SELECT SUM(b.total_price) FROM Booking b WHERE lower(b.status) = 'paid'")
    BigDecimal calculateTotalRevenue();

    @Query("SELECT COUNT(t) FROM Ticket t WHERE lower(t.booking.status) = 'paid'")
    Long countTotalPaidTickets();

    @Query("""
            SELECT b FROM Booking b
            JOIN FETCH b.user
            JOIN FETCH b.showtime s
            JOIN FETCH s.movie
            ORDER BY b.created_at DESC
            """)
    List<Booking> findTop10RecentBookings();

    @Query("SELECT SUM(b.total_price) FROM Booking b WHERE lower(b.status) = 'paid' AND b.created_at >= :start AND b.created_at <= :end")
    BigDecimal sumRevenueInRange(@Param("start") LocalDateTime start, @Param("end") LocalDateTime end);

    @Query("SELECT COUNT(t) FROM Ticket t WHERE lower(t.booking.status) = 'paid' AND t.booking.created_at >= :start AND t.booking.created_at <= :end")
    Long countTicketsInRange(@Param("start") LocalDateTime start, @Param("end") LocalDateTime end);

    @Query("""
            SELECT b FROM Booking b
            WHERE lower(b.status) = 'paid'
              AND b.created_at >= :start
              AND b.created_at <= :end
            """)
    List<Booking> findPaidBookingsInRange(@Param("start") LocalDateTime start, @Param("end") LocalDateTime end);

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Transactional
    @Query("""
            update Booking b
            set b.status = 'Cancelled'
            where lower(b.status) = 'pending'
              and b.created_at < :expiredBefore
            """)
    int cancelExpiredPendingBookings(@Param("expiredBefore") LocalDateTime expiredBefore);
}
