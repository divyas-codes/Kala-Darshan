package com.kaladarshan.dto;

import com.kaladarshan.model.CraftCategory;
import com.kaladarshan.model.EcoScore;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Detailed product response including artisan info, provenance events, and reviews.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProductDetailDto {

    private Long id;
    private String name;
    private String description;
    private CraftCategory category;
    private BigDecimal price;
    private BigDecimal originalPrice;
    private Integer stock;
    private Double rating;
    private Integer reviewCount;
    private String materials;
    private String dimensions;
    private String careInstructions;
    private Integer hoursOfWork;
    private EcoScore ecoScore;
    private String imageUrl;
    private String model3dUrl;
    private LocalDateTime createdAt;
    private ArtisanDto artisan;
    private List<OwnershipEventDto> ownershipHistory;
    private List<ReviewDto> reviews;
}
