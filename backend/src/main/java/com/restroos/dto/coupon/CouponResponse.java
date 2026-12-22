package com.restroos.dto.coupon;

import com.restroos.enums.CouponType;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Builder
public class CouponResponse {
    private Long id;
    private String code;
    private String description;
    private CouponType discountType;
    private BigDecimal discountValue;
    private BigDecimal minOrderAmount;
    private LocalDate expiryDate;
    private boolean active;
}
