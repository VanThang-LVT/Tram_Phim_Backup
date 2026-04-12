package com.example.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.entity.Seat;
import com.example.repository.SeatRepository;

@Service
public class SeatService {

    @Autowired
    private SeatRepository seatRepository;

    //Lấy danh sách tất cả các ghế
    public List<Seat> getAllSeats() {
        return seatRepository.findAll();
    }

    // Đảo ngược trạng thái isActive của ghế
    public Seat toggleSeatStatus(Integer seatId) {
        Seat seat = seatRepository.findById(seatId)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy ghế có ID: " + seatId));
        seat.setIsActive(!seat.getIsActive());
        return seatRepository.save(seat);
    }
}
