package com.kaladarshan.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

/**
 * Customer review and star rating for a product.
 */
@Entity
@Table(name = "reviews")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Review {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;

    @Column(nullable = false)
    private String reviewerName;

    @Column(nullable = false)
    private Integer stars;

    @Column(nullable = false, length = 1500)
    private String text;

    @Column(nullable = false)
    private boolean verifiedPurchase;

    @Column(nullable = false)
    private LocalDateTime createdAt;
}
