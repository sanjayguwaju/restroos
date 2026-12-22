package com.restroos.controller;

import com.restroos.dto.admin.AdminDashboardStatsResponse;
import com.restroos.service.AdminStatsService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/stats")
@RequiredArgsConstructor
public class AdminDashboardController {

    private final AdminStatsService statsService;

    @GetMapping
    public ResponseEntity<AdminDashboardStatsResponse> getStats() {
        return ResponseEntity.ok(statsService.getStats());
    }
}
