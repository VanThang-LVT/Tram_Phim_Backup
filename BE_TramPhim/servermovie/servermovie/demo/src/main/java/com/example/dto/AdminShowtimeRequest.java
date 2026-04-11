package com.example.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;

import lombok.Data;

@Data
public class AdminShowtimeRequest {
    private Integer movie_id;
    private Integer room_id;
    private LocalDate show_date;
    private LocalTime start_time;
    private LocalTime end_time;
    private BigDecimal price; 
}