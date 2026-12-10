package com.kaladarshan.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

/**
 * Result of validating and computing discount for a promotional coupon.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CouponValidateResponse {

    private boolean valid;
    private String code;
    private BigDecimal discountAmount;
    private BigDecimal finalSubtotal;
    private String message;
}
