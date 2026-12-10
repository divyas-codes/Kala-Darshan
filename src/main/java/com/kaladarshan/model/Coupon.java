package com.kaladarshan.model;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Promotional discount coupon stored in the database.
 */
@Entity
@Table(name = "coupons")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Coupon {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String code;

    @Column(precision = 5, scale = 2)
    private BigDecimal percentOff;

    @Column(precision = 12, scale = 2)
    private BigDecimal flatOff;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal minOrder;

    @Column(nullable = false)
    private LocalDateTime expiresAt;

    @Column(nullable = false)
    private Integer usageLimit;

    @Column(nullable = false)
    private Integer usedCount;

    @Column(nullable = false)
    private boolean active;
}
