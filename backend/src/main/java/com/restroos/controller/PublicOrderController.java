package com.restroos.controller;

import com.restroos.dto.order.OrderResponse;
import com.restroos.dto.order.QrOrderRequest;
import com.restroos.service.OrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/public/orders")
@RequiredArgsConstructor
public class PublicOrderController {

    private final OrderService orderService;

    @PostMapping("/qr")
    public ResponseEntity<OrderResponse> placeQrOrder(@Valid @RequestBody QrOrderRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(orderService.placeQrOrder(request));
    }

    @GetMapping("/track/{orderNumber}")
    public ResponseEntity<OrderResponse> trackOrder(@PathVariable String orderNumber) {
        return ResponseEntity.ok(orderService.trackByOrderNumber(orderNumber));
    }
}
