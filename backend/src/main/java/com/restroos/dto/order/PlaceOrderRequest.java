package com.restroos.dto.order;

import com.restroos.enums.OrderType;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.util.List;

@Data
public class PlaceOrderRequest {

    @NotNull(message = "Order type is required")
    private OrderType orderType;

    private Long tableId;

    @Size(max = 300)
    private String deliveryAddress;

    @Size(max = 300)
    private String notes;

    @NotEmpty(message = "Order must contain at least one item")
    @Valid
    private List<OrderItemRequest> items;
}
