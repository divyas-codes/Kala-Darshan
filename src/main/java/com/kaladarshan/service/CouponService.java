package com.kaladarshan.service;

import com.kaladarshan.dto.CouponValidateResponse;
import com.kaladarshan.exception.BadRequestException;
import com.kaladarshan.model.Coupon;
import com.kaladarshan.repository.CouponRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.Optional;

/**
 * Business logic for validating coupons and computing order discounts.
 */
@Service
@RequiredArgsConstructor
public class CouponService {

    private static final BigDecimal HUNDRED = new BigDecimal("100");
    private static final BigDecimal CRAFT10_PERCENT = new BigDecimal("10");

    private final CouponRepository couponRepository;

    @Transactional(readOnly = true)
    public CouponValidateResponse validateCoupon(String rawCode, BigDecimal rawSubtotal) {
        BigDecimal subtotal = rawSubtotal.setScale(2, RoundingMode.HALF_UP);
        String code = rawCode.trim().toUpperCase();

        Optional<Coupon> optionalCoupon = couponRepository.findByCodeIgnoreCase(code);
        if (optionalCoupon.isEmpty()) {
            if ("CRAFT10".equals(code)) {
                BigDecimal discount = computePercentageDiscount(subtotal, CRAFT10_PERCENT);
                return CouponValidateResponse.builder()
                        .valid(true)
                        .code("CRAFT10")
                        .discountAmount(discount)
                        .finalSubtotal(subtotal.subtract(discount).setScale(2, RoundingMode.HALF_UP))
                        .message("10% craft artisan discount applied")
                        .build();
            }
            return CouponValidateResponse.builder()
                    .valid(false)
                    .code(code)
                    .discountAmount(BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP))
                    .finalSubtotal(subtotal)
                    .message("Coupon code not found")
                    .build();
        }

        Coupon coupon = optionalCoupon.get();
        String validationError = checkEligibility(coupon, subtotal);
        if (validationError != null) {
            return CouponValidateResponse.builder()
                    .valid(false)
                    .code(coupon.getCode())
                    .discountAmount(BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP))
                    .finalSubtotal(subtotal)
                    .message(validationError)
                    .build();
        }

        BigDecimal discount = computeDiscount(coupon, subtotal);
        return CouponValidateResponse.builder()
                .valid(true)
                .code(coupon.getCode())
                .discountAmount(discount)
                .finalSubtotal(subtotal.subtract(discount).setScale(2, RoundingMode.HALF_UP))
                .message("Coupon applied successfully")
                .build();
    }

    /**
     * Validates and consumes a coupon during order placement; throws BadRequestException on invalid state.
     */
    @Transactional
    public BigDecimal applyCouponForOrder(String rawCode, BigDecimal subtotal) {
        String code = rawCode.trim().toUpperCase();
        Optional<Coupon> optionalCoupon = couponRepository.findByCodeIgnoreCase(code);

        if (optionalCoupon.isEmpty()) {
            if ("CRAFT10".equals(code)) {
                return computePercentageDiscount(subtotal, CRAFT10_PERCENT);
            }
            throw new BadRequestException("Invalid coupon code: " + code);
        }

        Coupon coupon = optionalCoupon.get();
        String validationError = checkEligibility(coupon, subtotal);
        if (validationError != null) {
            throw new BadRequestException(validationError);
        }

        coupon.setUsedCount(coupon.getUsedCount() + 1);
        couponRepository.save(coupon);
        return computeDiscount(coupon, subtotal);
    }

    private String checkEligibility(Coupon coupon, BigDecimal subtotal) {
        if (!coupon.isActive()) {
            return "Coupon " + coupon.getCode() + " is inactive";
        }
        if (coupon.getExpiresAt().isBefore(LocalDateTime.now())) {
            return "Coupon " + coupon.getCode() + " has expired";
        }
        if (coupon.getUsedCount() >= coupon.getUsageLimit()) {
            return "Coupon " + coupon.getCode() + " has reached its usage limit";
        }
        if (subtotal.compareTo(coupon.getMinOrder()) < 0) {
            return "Minimum order amount of INR " + coupon.getMinOrder() + " required for coupon " + coupon.getCode();
        }
        return null;
    }

    private BigDecimal computeDiscount(Coupon coupon, BigDecimal subtotal) {
        BigDecimal discount = BigDecimal.ZERO;
        if (coupon.getPercentOff() != null && coupon.getPercentOff().compareTo(BigDecimal.ZERO) > 0) {
            discount = computePercentageDiscount(subtotal, coupon.getPercentOff());
        } else if (coupon.getFlatOff() != null && coupon.getFlatOff().compareTo(BigDecimal.ZERO) > 0) {
            discount = coupon.getFlatOff().setScale(2, RoundingMode.HALF_UP);
        }
        return discount.min(subtotal).setScale(2, RoundingMode.HALF_UP);
    }

    private BigDecimal computePercentageDiscount(BigDecimal subtotal, BigDecimal percentOff) {
        return subtotal.multiply(percentOff)
                .divide(HUNDRED, 2, RoundingMode.HALF_UP)
                .min(subtotal)
                .setScale(2, RoundingMode.HALF_UP);
    }
}
