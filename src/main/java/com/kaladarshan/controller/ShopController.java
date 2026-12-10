package com.kaladarshan.controller;

import com.kaladarshan.dto.NearbyShopDto;
import com.kaladarshan.service.ShopService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * REST endpoints for discovering nearby physical craft partner shops.
 */
@RestController
@RequestMapping("/api/shops")
@RequiredArgsConstructor
public class ShopController {

    private final ShopService shopService;

    @GetMapping("/nearby")
    public ResponseEntity<List<NearbyShopDto>> getNearbyShops(
            @RequestParam double lat,
            @RequestParam double lng,
            @RequestParam(required = false) Double radiusKm) {
        return ResponseEntity.ok(shopService.findNearbyShops(lat, lng, radiusKm));
    }
}
