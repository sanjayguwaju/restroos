package com.restroos.dto.coupon;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;

@Getter
@Builder
public class ValidateCouponResponse {
    private String code;
    private boolean valid;
    private BigDecimal discountAmount;
    private String message;
}
