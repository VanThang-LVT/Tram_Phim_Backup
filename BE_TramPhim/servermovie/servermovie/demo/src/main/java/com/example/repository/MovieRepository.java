package com.example.repository;

import java.time.LocalDate;
import java.util.List;

import com.example.dto.TopBookedMovieResponse;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.example.entity.Movie;

public interface MovieRepository extends JpaRepository<Movie, Integer> {

    List<Movie> findByIsDeletedFalse();
    
    @Query("""
            select m
            from Movie m
            where m.isDeleted = false
            order by m.movie_id desc
            """)
    List<Movie> findActiveMoviesForAdmin(@Param("now") LocalDate now);

    List<Movie> findByTitleContainingIgnoreCaseAndIsDeletedFalse(String title);

    @Query("""
            select distinct m
            from Movie m
            left join m.genres g
            where (m.isDeleted = false)
              and (:title is null or lower(m.title) like lower(concat('%', :title, '%')))
              and (:genreId is null or g.genre_id = :genreId)
            order by m.movie_id desc
            """)
    List<Movie> searchMovies(@Param("title") String title, @Param("genreId") Integer genreId, @Param("now") LocalDate now);

    @Query("""
            select distinct m
            from Movie m
            join m.showtimes s
            where m.isDeleted = false and s.show_date >= :currentDate
            order by m.release_date desc, m.movie_id desc
            """)
    List<Movie> findNowShowingMovies(@Param("currentDate") LocalDate currentDate);

    @Query("""
            select m
            from Movie m
            where m.isDeleted = false and m.release_date > :currentDate
            order by m.release_date asc, m.movie_id desc
            """)
    List<Movie> findComingSoonMovies(@Param("currentDate") LocalDate currentDate);

    @Query("""
            select distinct m
            from Movie m
            join m.showtimes s
            WHERE m.isDeleted = false
              AND s.show_date >= :now
            ORDER BY m.movie_id DESC
            """)
    List<Movie> findMoviesWithActiveShowtimes(@Param("now") LocalDate now);

    @Query(value = """
            select
                m.movie_id as movieId,
                m.title as title,
                m.description as description,
                m.duration as duration,
                m.poster_url as posterUrl,
                m.release_date as releaseDate,
                count(b.booking_id) as totalBookings
            from movies m
            left join showtimes s on m.movie_id = s.movie_id
            left join bookings b on s.showtime_id = b.showtime_id
            where (s.show_date > :currentDate OR s.show_date IS NULL)
              AND m.is_deleted = false
            group by m.movie_id, m.title, m.description, m.duration, m.poster_url, m.release_date
            order by totalBookings desc
            limit 5
            """, nativeQuery = true)
    List<TopBookedMovieResponse> findTop5BookedMovies(@Param("currentDate") LocalDate currentDate);
}
