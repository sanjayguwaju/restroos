package com.restroos.controller;

import com.restroos.dto.order.OrderResponse;
import com.restroos.dto.order.PlaceOrderRequest;
import com.restroos.enums.OrderStatus;
import com.restroos.enums.Role;
import com.restroos.enums.StaffType;
import com.restroos.security.CustomUserDetails;
import com.restroos.service.OrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/staff/orders")
@RequiredArgsConstructor
public class StaffOrderController {

    private final OrderService orderService;

    @GetMapping
    public ResponseEntity<List<OrderResponse>> listAll() {
        return ResponseEntity.ok(orderService.getAllOrders());
    }

    @GetMapping("/kitchen-queue")
    public ResponseEntity<List<OrderResponse>> kitchenQueue() {
        return ResponseEntity.ok(orderService.getKitchenQueue());
    }

    @PostMapping
    public ResponseEntity<OrderResponse> createWaiterOrder(
            Authentication auth,
            @Valid @RequestBody PlaceOrderRequest request
    ) {
        requireStaffType(auth, StaffType.WAITER);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(orderService.placeWaiterOrder(auth.getName(), request));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<OrderResponse> updateStatus(
            @PathVariable Long id,
            @RequestParam OrderStatus status,
            Authentication auth
    ) {
        if (status == OrderStatus.PREPARING || status == OrderStatus.READY) {
            requireStaffType(auth, StaffType.CHEF);
        } else if (status == OrderStatus.SERVED || status == OrderStatus.DELIVERED || status == OrderStatus.CONFIRMED) {
            requireAnyStaffType(auth, StaffType.WAITER, StaffType.CHEF);
        } else if (status == OrderStatus.PAID) {
            requireStaffType(auth, StaffType.CASHIER);
        }
        return ResponseEntity.ok(orderService.updateOrderStatus(id, status));
    }

    private void requireStaffType(Authentication auth, StaffType required) {
        requireAnyStaffType(auth, required);
    }

    private void requireAnyStaffType(Authentication auth, StaffType... allowed) {
        if (auth.getPrincipal() instanceof CustomUserDetails user && user.getRole() == Role.STAFF) {
            for (StaffType type : allowed) {
                if (user.getStaffType() == type) return;
            }
            throw new AccessDeniedException("This action is not allowed for staff type: " + user.getStaffType());
        }
    }
}
