package com.kaladarshan.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

/**
 * Provenance milestone response DTO for a handicraft product.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OwnershipEventDto {

    private Long id;
    private LocalDate date;
    private String ownerName;
    private String description;
}
