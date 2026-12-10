package com.kaladarshan.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Public artisan profile response DTO.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ArtisanDto {

    private Long id;
    private String name;
    private String email;
    private String city;
    private String state;
    private Double latitude;
    private Double longitude;
    private String craft;
    private String story;
    private Integer yearsOfExperience;
    private boolean verified;
}
