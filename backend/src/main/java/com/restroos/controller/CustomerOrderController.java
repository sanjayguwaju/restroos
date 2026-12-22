package com.restroos.controller;

import com.restroos.dto.order.OrderItemRequest;
import com.restroos.dto.order.OrderResponse;
import com.restroos.dto.order.PlaceOrderRequest;
import com.restroos.service.OrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/customer/orders")
@RequiredArgsConstructor
public class CustomerOrderController {

    private final OrderService orderService;

    @PostMapping
    public ResponseEntity<OrderResponse> placeOrder(
            Authentication auth,
            @Valid @RequestBody PlaceOrderRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(orderService.placeCustomerOrder(auth.getName(), request));
    }

    @GetMapping
    public ResponseEntity<List<OrderResponse>> myOrders(Authentication auth) {
        return ResponseEntity.ok(orderService.getMyOrders(auth.getName()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<OrderResponse> getOrderById(@PathVariable Long id, Authentication auth) {
        return ResponseEntity.ok(orderService.getCustomerOrderById(id, auth.getName()));
    }

    @PostMapping("/{id}/items")
    public ResponseEntity<OrderResponse> addItems(
            @PathVariable Long id,
            Authentication auth,
            @Valid @RequestBody List<OrderItemRequest> items
    ) {
        return ResponseEntity.ok(orderService.addItemsToMyOrder(id, auth.getName(), items));
    }
}
