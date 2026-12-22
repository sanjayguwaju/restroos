package com.restroos.controller;

import com.restroos.dto.coupon.ValidateCouponResponse;
import com.restroos.service.CouponService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;

@RestController
@RequestMapping("/api/public/coupons")
@RequiredArgsConstructor
public class PublicCouponController {

    private final CouponService couponService;

    @GetMapping("/validate")
    public ResponseEntity<ValidateCouponResponse> validate(
            @RequestParam String code,
            @RequestParam BigDecimal subtotal
    ) {
        return ResponseEntity.ok(couponService.validatePreview(code, subtotal));
    }
}
