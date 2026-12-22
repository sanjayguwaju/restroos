package com.restroos.controller;

import com.restroos.dto.billing.BillResponse;
import com.restroos.dto.payment.MockEsewaInitiateRequest;
import com.restroos.dto.payment.MockEsewaInitiateResponse;
import com.restroos.dto.payment.MockEsewaVerifyRequest;
import com.restroos.service.MockEsewaService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/public/mock-esewa")
@RequiredArgsConstructor
public class MockEsewaController {

    private final MockEsewaService mockEsewaService;

    @PostMapping("/initiate")
    public ResponseEntity<MockEsewaInitiateResponse> initiate(@RequestBody MockEsewaInitiateRequest request) {
        return ResponseEntity.ok(mockEsewaService.initiate(request));
    }

    @PostMapping("/verify")
    public ResponseEntity<BillResponse> verify(@Valid @RequestBody MockEsewaVerifyRequest request) {
        return ResponseEntity.ok(mockEsewaService.verifyAndAccept(request));
    }
}
