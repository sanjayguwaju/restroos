package com.restroos.dto.order;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.util.List;

@Data
public class QrOrderRequest {

    @NotNull(message = "Table ID is required")
    private Long tableId;

    @NotBlank(message = "Please enter your name")
    @Size(max = 100)
    private String guestName;

    @Size(max = 20)
    private String guestPhone;

    @Size(max = 300)
    private String notes;

    @NotEmpty(message = "Please select at least one item")
    @Valid
    private List<OrderItemRequest> items;
}
