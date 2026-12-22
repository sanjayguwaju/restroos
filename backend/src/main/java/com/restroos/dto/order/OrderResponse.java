package com.restroos.dto.order;

import com.restroos.enums.OrderStatus;
import com.restroos.enums.OrderType;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Getter
@Builder
public class OrderResponse {
    private Long id;
    private String orderNumber;
    private Long customerId;
    private String customerName;
    private String guestName;
    private String guestPhone;
    private Long tableId;
    private String tableNumber;
    private OrderType orderType;
    private OrderStatus status;
    private String deliveryAddress;
    private String notes;
    private BigDecimal totalAmount;
    private List<OrderItemResponse> items;
    private LocalDateTime createdAt;
}
