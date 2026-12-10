package com.kaladarshan.controller;

import com.kaladarshan.dto.ArtisanDto;
import com.kaladarshan.service.ArtisanService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * REST endpoints for listing and inspecting master artisans.
 */
@RestController
@RequestMapping("/api/artisans")
@RequiredArgsConstructor
public class ArtisanController {

    private final ArtisanService artisanService;

    @GetMapping
    public ResponseEntity<List<ArtisanDto>> getAllArtisans() {
        return ResponseEntity.ok(artisanService.getAllArtisans());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ArtisanDto> getArtisanById(@PathVariable Long id) {
        return ResponseEntity.ok(artisanService.getArtisanById(id));
    }
}
