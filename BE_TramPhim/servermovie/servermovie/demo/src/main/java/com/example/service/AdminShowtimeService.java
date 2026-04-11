package com.example.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.dto.AdminShowtimeRequest;
import com.example.entity.Movie;
import com.example.entity.Room;
import com.example.entity.Showtime;
import com.example.repository.MovieRepository;
import com.example.repository.RoomRepository;
import com.example.repository.ShowtimeRepository;

@Service
public class AdminShowtimeService {

    @Autowired 
    private ShowtimeRepository showtimeRepo; // Dùng lại file cũ của nhóm
    
    @Autowired 
    private MovieRepository movieRepo;
    
    @Autowired 
    private RoomRepository roomRepo; 

    // Lấy danh sách dùng hàm cực xịn bạn đã viết
    public List<Showtime> getListForAdmin() {
        return showtimeRepo.findAllWithMovieAndRoom(); 
    }

    // Thêm mới với Exception rành mạch
    public Showtime createNewByAdmin(AdminShowtimeRequest payload) {
        Movie movie = movieRepo.findById(payload.getMovie_id())
            .orElseThrow(() -> new IllegalArgumentException("Lỗi: Phim này không tồn tại trong hệ thống!"));
            
        Room room = roomRepo.findById(payload.getRoom_id())
            .orElseThrow(() -> new IllegalArgumentException("Lỗi: Phòng chiếu không hợp lệ!"));

        Showtime st = new Showtime();
        st.setMovie(movie);
        st.setRoom(room);
        st.setShow_date(payload.getShow_date());
        st.setStart_time(payload.getStart_time());
        st.setEnd_time(payload.getEnd_time());
        st.setPrice(payload.getPrice());

        return showtimeRepo.save(st);
    }

    // Xóa an toàn
    public void deleteByAdmin(Integer showtimeId) {
        if (!showtimeRepo.existsById(showtimeId)) {
            throw new IllegalArgumentException("Lỗi: Không tìm thấy suất chiếu này!");
        }
        showtimeRepo.deleteById(showtimeId);
    }

    // SỬA SUẤT CHIẾU
    public Showtime updateByAdmin(Integer id, AdminShowtimeRequest payload) {
        // 1. Tìm suất chiếu cũ xem có tồn tại không
        Showtime existingShowtime = showtimeRepo.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Lỗi: Không tìm thấy suất chiếu cần sửa!"));

        // 2. Kiểm tra Phim và Phòng mới có hợp lệ không
        Movie movie = movieRepo.findById(payload.getMovie_id())
            .orElseThrow(() -> new IllegalArgumentException("Lỗi: Phim này không tồn tại!"));
            
        Room room = roomRepo.findById(payload.getRoom_id())
            .orElseThrow(() -> new IllegalArgumentException("Lỗi: Phòng chiếu không hợp lệ!"));

        // 3. Cập nhật dữ liệu mới vào suất chiếu cũ
        existingShowtime.setMovie(movie);
        existingShowtime.setRoom(room);
        existingShowtime.setShow_date(payload.getShow_date());
        existingShowtime.setStart_time(payload.getStart_time());
        existingShowtime.setEnd_time(payload.getEnd_time());
        existingShowtime.setPrice(payload.getPrice());

        // 4. Lưu lại
        return showtimeRepo.save(existingShowtime);
    }
}