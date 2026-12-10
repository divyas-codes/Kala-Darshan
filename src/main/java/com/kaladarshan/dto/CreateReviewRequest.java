package com.kaladarshan.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Request payload for submitting a product review.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateReviewRequest {

    @NotBlank(message = "Reviewer name is required")
    @Size(max = 120, message = "Reviewer name must be at most 120 characters")
    private String reviewerName;

    @NotNull(message = "Star rating is required")
    @Min(value = 1, message = "Rating must be at least 1 star")
    @Max(value = 5, message = "Rating must be at most 5 stars")
    private Integer stars;

    @NotBlank(message = "Review text is required")
    @Size(max = 1500, message = "Review text must be at most 1500 characters")
    private String text;

    private boolean verifiedPurchase;
}
