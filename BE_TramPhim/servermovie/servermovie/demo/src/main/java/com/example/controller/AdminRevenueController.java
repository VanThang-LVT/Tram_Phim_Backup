package com.example.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.dto.RevenueReportResponse;
import com.example.service.AdminRevenueService;

@RestController
@RequestMapping("/api/admin/revenue")
public class AdminRevenueController {

    @Autowired
    private AdminRevenueService adminRevenueService;

    @GetMapping("/report")
    public ResponseEntity<RevenueReportResponse> getReport(@RequestParam(defaultValue = "week") String period) {
        return ResponseEntity.ok(adminRevenueService.getRevenueReport(period));
    }
}
