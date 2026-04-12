package com.example.service;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import java.util.Optional;

import com.example.dto.TopBookedMovieResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.dto.MovieRequest;
import com.example.entity.Genre;
import com.example.entity.Movie;
import com.example.repository.GenreRepository;
import com.example.repository.MovieRepository;

@Service
public class MovieService {

    @Autowired
    private MovieRepository movieRepository;

    @Autowired
    private GenreRepository genreRepository; // Thêm dòng này để gọi được bảng Thể loại

    // ==========================================
    // CÁC HÀM DÀNH CHO KHÁCH HÀNG (GIỮ NGUYÊN)
    // ==========================================
    public List<Movie> getAllMovies() {
        LocalDate now = LocalDate.now(ZoneId.of("Asia/Ho_Chi_Minh"));
        return movieRepository.findActiveMoviesForAdmin(now);
    }

    public Optional<Movie> getMovieById(Integer id) {
        return movieRepository.findById(id);
    }

    public List<Movie> searchMovies(String title, Integer genreId) {
        String normalizedTitle = title != null ? title.trim() : null;
        if (normalizedTitle != null && normalizedTitle.isEmpty()) {
            normalizedTitle = null;
        }
        LocalDate now = LocalDate.now(ZoneId.of("Asia/Ho_Chi_Minh"));
        return movieRepository.searchMovies(normalizedTitle, genreId, now);
    }

    public List<Movie> getNowShowingMovies() {
        LocalDate currentDate = LocalDate.now(ZoneId.of("Asia/Ho_Chi_Minh"));
        return movieRepository.findNowShowingMovies(currentDate);
    }

    public List<Movie> getComingSoonMovies() {
        LocalDate currentDate = LocalDate.now(ZoneId.of("Asia/Ho_Chi_Minh"));
        return movieRepository.findComingSoonMovies(currentDate);
    }

    public List<TopBookedMovieResponse> getTop5BookedMovies() {
        LocalDate currentDate = LocalDate.now(ZoneId.of("Asia/Ho_Chi_Minh"));
        return movieRepository.findTop5BookedMovies(currentDate);
    }

    public List<Movie> getMoviesWithShowtimes() {
        LocalDate now = LocalDate.now(ZoneId.of("Asia/Ho_Chi_Minh"));
        return movieRepository.findMoviesWithActiveShowtimes(now);
    }

    // ==========================================
    // CÁC HÀM MỚI DÀNH CHO ADMIN
    // ==========================================

    // 1. Thêm Phim
    @Transactional
    public Movie createMovie(MovieRequest request) {
        Movie movie = new Movie();
        movie.setTitle(request.title);
        movie.setDescription(request.description);
        movie.setDuration(request.duration);
        movie.setPoster_url(request.poster_url);
        movie.setRelease_date(request.release_date);
        movie.setStatus(request.status);

        // Map thể loại: Tìm các thể loại trong DB dựa vào danh sách ID gửi lên
        if (request.genre_ids != null && !request.genre_ids.isEmpty()) {
            List<Genre> genres = genreRepository.findAllById(request.genre_ids);
            movie.setGenres(genres); 
        }

        return movieRepository.save(movie);
    }

    // 2. Cập nhật Phim
    @Transactional
    public Movie updateMovie(Integer id, MovieRequest request) {
        Movie movie = movieRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy phim với ID: " + id));

        movie.setTitle(request.title);
        movie.setDescription(request.description);
        movie.setDuration(request.duration);
        movie.setPoster_url(request.poster_url);
        movie.setRelease_date(request.release_date);
        movie.setStatus(request.status);

        // Cập nhật lại danh sách thể loại
        if (request.genre_ids != null) {
            List<Genre> genres = genreRepository.findAllById(request.genre_ids);
            movie.setGenres(genres);
        }

        return movieRepository.save(movie);
    }

    @Transactional
    public void deleteMovie(Integer id) {
        Movie movie = movieRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy phim để xóa!"));
        
        // Soft Delete: Chỉ đánh dấu là đã xóa
        movie.setIsDeleted(true);
        movieRepository.save(movie);
    }
}
