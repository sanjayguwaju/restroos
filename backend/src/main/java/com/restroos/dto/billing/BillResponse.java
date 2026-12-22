package com.restroos.dto.billing;

import com.restroos.dto.order.OrderItemResponse;
import com.restroos.enums.OrderType;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Getter
@Builder
public class BillResponse {
    private Long id;
    private String billNumber;
    private Long orderId;
    private String orderNumber;
    private OrderType orderType;
    private String tableNumber;
    private String customerName;
    private BigDecimal subtotal;
    private BigDecimal taxAmount;
    private BigDecimal serviceCharge;
    private BigDecimal discountAmount;
    private BigDecimal grandTotal;
    private boolean paid;
    private List<OrderItemResponse> items;
    private List<PaymentResponse> payments;
    private LocalDateTime createdAt;
}
