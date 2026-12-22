package com.restroos.service;

import com.restroos.dto.coupon.CouponRequest;
import com.restroos.dto.coupon.CouponResponse;
import com.restroos.dto.coupon.ValidateCouponResponse;
import com.restroos.entity.Coupon;
import com.restroos.enums.CouponType;
import com.restroos.exception.BadRequestException;
import com.restroos.exception.ConflictException;
import com.restroos.exception.ResourceNotFoundException;
import com.restroos.repository.CouponRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CouponService {

    private final CouponRepository couponRepository;

    @Transactional(readOnly = true)
    public List<CouponResponse> getAll() {
        return couponRepository.findAll(Sort.by("createdAt").descending())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public CouponResponse create(CouponRequest req) {
        String code = req.getCode().trim().toUpperCase();
        if (couponRepository.existsByCodeIgnoreCase(code)) {
            throw new ConflictException("Coupon code '" + code + "' already exists");
        }
        Coupon coupon = Coupon.builder()
                .code(code)
                .description(req.getDescription())
                .discountType(req.getDiscountType())
                .discountValue(req.getDiscountValue())
                .minOrderAmount(req.getMinOrderAmount() != null ? req.getMinOrderAmount() : BigDecimal.ZERO)
                .expiryDate(req.getExpiryDate())
                .active(true)
                .build();
        return toResponse(couponRepository.save(coupon));
    }

    @Transactional
    public CouponResponse toggleActive(Long id) {
        Coupon coupon = couponRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Coupon not found"));
        coupon.setActive(!coupon.isActive());
        return toResponse(couponRepository.save(coupon));
    }

    @Transactional
    public void delete(Long id) {
        if (!couponRepository.existsById(id)) {
            throw new ResourceNotFoundException("Coupon not found");
        }
        couponRepository.deleteById(id);
    }

    @Transactional(readOnly = true)
    public BigDecimal calculateDiscount(String code, BigDecimal subtotal) {
        Coupon coupon = couponRepository.findByCodeIgnoreCase(code.trim())
                .orElseThrow(() -> new BadRequestException("Invalid coupon code: " + code));

        if (!coupon.isActive()) {
            throw new BadRequestException("This coupon is inactive");
        }
        if (coupon.getExpiryDate().isBefore(LocalDate.now())) {
            throw new BadRequestException("This coupon has expired");
        }
        if (subtotal.compareTo(coupon.getMinOrderAmount()) < 0) {
            throw new BadRequestException("Minimum order amount for this coupon is Rs. " + coupon.getMinOrderAmount());
        }

        BigDecimal discount = coupon.getDiscountType() == CouponType.PERCENTAGE
                ? subtotal.multiply(coupon.getDiscountValue()).divide(new BigDecimal("100"), 2, RoundingMode.HALF_UP)
                : coupon.getDiscountValue().setScale(2, RoundingMode.HALF_UP);

        return discount.min(subtotal);
    }

    @Transactional(readOnly = true)
    public ValidateCouponResponse validatePreview(String code, BigDecimal subtotal) {
        try {
            BigDecimal discount = calculateDiscount(code, subtotal);
            return ValidateCouponResponse.builder()
                    .code(code.trim().toUpperCase())
                    .valid(true)
                    .discountAmount(discount)
                    .message("Coupon applied: Rs. " + discount + " off")
                    .build();
        } catch (BadRequestException ex) {
            return ValidateCouponResponse.builder()
                    .code(code.trim().toUpperCase())
                    .valid(false)
                    .discountAmount(BigDecimal.ZERO)
                    .message(ex.getMessage())
                    .build();
        }
    }

    private CouponResponse toResponse(Coupon c) {
        return CouponResponse.builder()
                .id(c.getId())
                .code(c.getCode())
                .description(c.getDescription())
                .discountType(c.getDiscountType())
                .discountValue(c.getDiscountValue())
                .minOrderAmount(c.getMinOrderAmount())
                .expiryDate(c.getExpiryDate())
                .active(c.isActive())
                .build();
    }
}
