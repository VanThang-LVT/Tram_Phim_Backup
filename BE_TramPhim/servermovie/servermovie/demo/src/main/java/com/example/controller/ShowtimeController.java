package com.example.controller;

import java.time.LocalDate;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.dto.AdminShowtimeRequest;
import com.example.dto.ShowtimeResponse;
import com.example.dto.ShowtimeSeatResponse;
import com.example.entity.Showtime;
import com.example.service.AdminShowtimeService;
import com.example.service.ShowtimeService;

@RestController
@RequestMapping("/api/showtimes")
public class ShowtimeController {

    @Autowired
    private ShowtimeService showtimeService;

    @Autowired
    private AdminShowtimeService adminShowtimeService;

    // ==================== GET (Công khai - Ai cũng xem được) ====================

    //API lấy toàn bộ suất chiếu (dành cho khách hàng - DTO response)
    @GetMapping
    public List<ShowtimeResponse> getAllShowtimes() {
        return showtimeService.getAllShowtimes();
    }

    //API lấy suất chiếu theo id phim
    @GetMapping("/movie/{movieId}")
    public List<ShowtimeResponse> getShowtimesByMovieId(@PathVariable Integer movieId) {
        return showtimeService.getShowtimesByMovieId(movieId);
    }

    //API lấy suất chiếu theo id phim và ngày
    @GetMapping("/movie/{movieId}/date")
    public List<ShowtimeResponse> getShowtimesByMovieIdAndDate(
            @PathVariable Integer movieId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate showDate) {
        return showtimeService.getShowtimesByMovieIdAndDate(movieId, showDate);
    }

    //API lấy chi tiết 1 suất chiếu
    @GetMapping("/{showtimeId}")
    public ShowtimeResponse getShowtimeById(@PathVariable Integer showtimeId) {
        return showtimeService.getShowtimeById(showtimeId);
    }

    //API lấy tất cả các ghế của 1 suất chiếu
    @GetMapping("/{showtimeId}/seats")
    public List<ShowtimeSeatResponse> getSeatsByShowtimeId(@PathVariable Integer showtimeId) {
        return showtimeService.getSeatsByShowtimeId(showtimeId);
    }

    // API lấy danh sách suất chiếu cho Admin (trả về Entity đầy đủ)
    @GetMapping("/admin-list")
    public ResponseEntity<List<Showtime>> getAdminList() {
        return ResponseEntity.ok(adminShowtimeService.getListForAdmin());
    }

    // ==================== POST / PUT / DELETE (Chỉ Admin - Bảo mật bởi SecurityConfig) ====================

    @PostMapping
    public ResponseEntity<?> createShowtime(@RequestBody AdminShowtimeRequest payload) {
        try {
            adminShowtimeService.createNewByAdmin(payload);
            return ResponseEntity.ok("Thêm mới suất chiếu thành công!");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Lỗi thêm mới: " + e.getMessage());
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateShowtime(@PathVariable Integer id, @RequestBody AdminShowtimeRequest payload) {
        try {
            adminShowtimeService.updateByAdmin(id, payload);
            return ResponseEntity.ok("Cập nhật thông tin suất chiếu " + id + " thành công!");
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().body("Lỗi cập nhật: " + e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteShowtime(@PathVariable Integer id) {
        try {
            adminShowtimeService.deleteByAdmin(id);
            return ResponseEntity.ok("Đã xóa suất chiếu " + id + " thành công!");
        } catch (DataIntegrityViolationException e) {
            return ResponseEntity.badRequest().body("Không thể xóa suất chiếu này vì đã có khách đặt vé hoặc có dữ liệu liên quan!");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Lỗi xóa: " + e.getMessage());
        }
    }
}
