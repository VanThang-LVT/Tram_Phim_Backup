package com.example.controller;

import java.util.List;
import java.util.Map;

import com.example.dto.TopBookedMovieResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.dto.MovieRequest;
import com.example.entity.Movie;
import com.example.service.MovieService;

@RestController
@RequestMapping("/api/movies")
public class MovieController {

    @Autowired
    private MovieService movieService;

    // ==================== GET (Công khai - Ai cũng xem được) ====================

    @GetMapping
    public List<Movie> getAllMovies() {
        return movieService.getAllMovies();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Movie> getMovieById(@PathVariable Integer id) {
        return movieService.getMovieById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/now-showing")
    public List<Movie> getNowShowingMovies() {
        return movieService.getNowShowingMovies();
    }

    @GetMapping("/coming-soon")
    public List<Movie> getComingSoonMovies() {
        return movieService.getComingSoonMovies();
    }

    @GetMapping("/top-booked")
    public List<TopBookedMovieResponse> getTop5BookedMovies() {
        return movieService.getTop5BookedMovies();
    }

    @GetMapping("/with-showtimes")
    public List<Movie> getMoviesWithShowtimes() {
        return movieService.getMoviesWithShowtimes();
    }

    // ==================== POST / PUT / DELETE (Chỉ Admin - Bảo mật bởi SecurityConfig) ====================

    @PostMapping
    public ResponseEntity<?> createMovie(@RequestBody MovieRequest request) {
        try {
            Movie movie = movieService.createMovie(request);
            return ResponseEntity.ok(Map.of(
                    "message", "Thêm phim thành công!",
                    "movie", movie
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateMovie(@PathVariable Integer id, @RequestBody MovieRequest request) {
        try {
            Movie movie = movieService.updateMovie(id, request);
            return ResponseEntity.ok(Map.of(
                    "message", "Cập nhật phim thành công!",
                    "movie", movie
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteMovie(@PathVariable Integer id) {
        try {
            movieService.deleteMovie(id);
            return ResponseEntity.ok(Map.of("message", "Đã lưu trữ phim thành công (Xóa mềm)!"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(
                "error", "Không thể xóa phim này! Chi tiết lỗi: " + e.getMessage()
            ));
        }
    }
}
