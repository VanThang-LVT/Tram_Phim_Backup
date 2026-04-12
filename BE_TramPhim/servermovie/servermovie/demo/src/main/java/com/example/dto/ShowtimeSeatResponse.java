package com.example.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ShowtimeSeatResponse {

    private Integer seatId;
    private Integer roomId;
    private String seatNumber; // Đây là phần số (ví dụ: 1)
    private String rowLabel;   // Đây là phần chữ (ví dụ: A)
    private String label;      // Đây là nhãn đầy đủ (ví dụ: A1)
    private Double price;
    private String status;
}
