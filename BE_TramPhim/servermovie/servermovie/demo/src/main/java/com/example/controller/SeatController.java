package com.example.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.entity.Seat;
import com.example.repository.SeatRepository;
import com.example.service.SeatService;

@RestController
@RequestMapping("/api/seats")
public class SeatController {

    @Autowired
    private SeatService seatService;

    @Autowired
    private SeatRepository seatRepository;

    //API lấy danh sách tất cả các ghế
    @GetMapping
    public List<Seat> getAllSeats() {
        return seatService.getAllSeats();
    }

    //API lấy ghế theo phòng
    @GetMapping("/room/{roomId}")
    public List<Seat> getSeatsByRoomId(@PathVariable Integer roomId) {
        return seatRepository.findAllByRoomId(roomId);
    }

    // API đảo ngược trạng thái hoạt động (Bảo trì)
    @org.springframework.web.bind.annotation.PutMapping("/{id}/status")
    public Seat toggleSeatStatus(@PathVariable Integer id) {
        return seatService.toggleSeatStatus(id);
    }
}
