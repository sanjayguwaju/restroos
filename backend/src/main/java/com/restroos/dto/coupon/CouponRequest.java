package com.restroos.dto.coupon;

import com.restroos.enums.CouponType;
import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class CouponRequest {

    @NotBlank(message = "Coupon code is required")
    @Size(min = 3, max = 30)
    private String code;

    @Size(max = 200)
    private String description;

    @NotNull(message = "Discount type is required")
    private CouponType discountType;

    @NotNull(message = "Discount value is required")
    @DecimalMin(value = "0.01", message = "Discount must be greater than 0")
    private BigDecimal discountValue;

    @DecimalMin(value = "0.0")
    private BigDecimal minOrderAmount = BigDecimal.ZERO;

    @NotNull(message = "Expiry date is required")
    private LocalDate expiryDate;
}
