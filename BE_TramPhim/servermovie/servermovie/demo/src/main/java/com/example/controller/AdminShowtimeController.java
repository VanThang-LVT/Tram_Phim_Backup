package com.example.controller;

import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.example.dto.AdminShowtimeRequest;
import com.example.entity.Showtime;
import com.example.service.AdminShowtimeService;

@RestController
@RequestMapping("/api/admin/showtimes")
@CrossOrigin(origins = "*") 
public class AdminShowtimeController {

    @Autowired
    private AdminShowtimeService adminShowtimeService;

    // 1. GET - Lấy danh sách (Giữ nguyên vì GET thường chạy qua một luồng khác)
    @GetMapping
    public ResponseEntity<List<Showtime>> getAll() {
        return ResponseEntity.ok(adminShowtimeService.getListForAdmin());
    }

    // 2. POST - Thêm suất chiếu
    @PostMapping
    public ResponseEntity<?> create(@RequestBody AdminShowtimeRequest payload) {
        try {
            adminShowtimeService.createNewByAdmin(payload);
            // SỬA TẠI ĐÂY: Trả về chuỗi thông báo thay vì đối tượng để tránh lỗi JSON 500
            return ResponseEntity.ok("Thêm mới suất chiếu thành công!");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Lỗi thêm mới: " + e.getMessage());
        }
    }

    // 3. DELETE - Xóa suất chiếu
    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Integer id) {
        try {
            adminShowtimeService.deleteByAdmin(id);
            return ResponseEntity.ok("Đã xóa suất chiếu " + id + " thành công!");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Lỗi xóa: " + e.getMessage());
        }
    }

    // 4. PUT - Sửa suất chiếu
    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable Integer id, @RequestBody AdminShowtimeRequest payload) {
        try {
            adminShowtimeService.updateByAdmin(id, payload);
            // SỬA TẠI ĐÂY: Chỉ trả về thông báo thành công
            // Điều này giúp tránh lỗi 500 khi Jackson cố gắng serialize các liên kết Lazy
            return ResponseEntity.ok("Cập nhật thông tin suất chiếu " + id + " thành công!");
        } catch (Exception e) {
            // Log lỗi ra console để debug nếu cần
            e.printStackTrace(); 
            return ResponseEntity.badRequest().body("Lỗi cập nhật: " + e.getMessage());
        }
    }
}