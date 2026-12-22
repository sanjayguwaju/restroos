package com.restroos.dto.billing;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class GenerateBillRequest {

    @NotNull(message = "Order ID is required")
    private Long orderId;

    @DecimalMin(value = "0.0")
    @DecimalMax(value = "30.0")
    private BigDecimal serviceChargePercent = BigDecimal.ZERO;

    @DecimalMin(value = "0.0")
    private BigDecimal discountAmount = BigDecimal.ZERO;

    private String couponCode;
}
