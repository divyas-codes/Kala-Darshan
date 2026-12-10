package com.kaladarshan.service;

import com.kaladarshan.dto.NearbyShopDto;
import com.kaladarshan.exception.BadRequestException;
import com.kaladarshan.model.PartnerShop;
import com.kaladarshan.repository.PartnerShopRepository;
import com.kaladarshan.util.GeoUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;

/**
 * Business logic for finding nearby physical partner craft shops sorted by Haversine distance.
 */
@Service
@RequiredArgsConstructor
public class ShopService {

    private final PartnerShopRepository partnerShopRepository;

    @Transactional(readOnly = true)
    public List<NearbyShopDto> findNearbyShops(double lat, double lng, Double radiusKm) {
        if (lat < -90.0 || lat > 90.0 || lng < -180.0 || lng > 180.0) {
            throw new BadRequestException("Coordinates must be valid latitude [-90, 90] and longitude [-180, 180]");
        }
        if (radiusKm != null && radiusKm <= 0) {
            throw new BadRequestException("radiusKm must be greater than zero");
        }

        return partnerShopRepository.findAll().stream()
                .map(shop -> toNearbyDto(shop, GeoUtils.haversineKm(lat, lng, shop.getLatitude(), shop.getLongitude())))
                .filter(dto -> radiusKm == null || dto.getDistanceKm() <= radiusKm)
                .sorted(Comparator.comparingDouble(NearbyShopDto::getDistanceKm))
                .toList();
    }

    private NearbyShopDto toNearbyDto(PartnerShop shop, double distanceKm) {
        return NearbyShopDto.builder()
                .id(shop.getId())
                .name(shop.getName())
                .address(shop.getAddress())
                .city(shop.getCity())
                .latitude(shop.getLatitude())
                .longitude(shop.getLongitude())
                .phone(shop.getPhone())
                .openingHours(shop.getOpeningHours())
                .craftsSold(shop.getCraftsSold())
                .distanceKm(distanceKm)
                .build();
    }
}
