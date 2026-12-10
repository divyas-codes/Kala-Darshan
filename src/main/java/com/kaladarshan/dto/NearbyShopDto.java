package com.kaladarshan.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Partner shop response including computed Haversine distance in kilometers.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class NearbyShopDto {

    private Long id;
    private String name;
    private String address;
    private String city;
    private Double latitude;
    private Double longitude;
    private String phone;
    private String openingHours;
    private String craftsSold;
    private Double distanceKm;
}
