package com.kaladarshan.service;

import com.kaladarshan.dto.ArtisanDto;
import com.kaladarshan.exception.ResourceNotFoundException;
import com.kaladarshan.model.Artisan;
import com.kaladarshan.repository.ArtisanRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Business logic for retrieving artisan master profiles.
 */
@Service
@RequiredArgsConstructor
public class ArtisanService {

    private final ArtisanRepository artisanRepository;

    @Transactional(readOnly = true)
    public List<ArtisanDto> getAllArtisans() {
        return artisanRepository.findAll(Sort.by(Sort.Direction.ASC, "id"))
                .stream()
                .map(this::toDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public ArtisanDto getArtisanById(Long id) {
        Artisan artisan = artisanRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Artisan not found with id: " + id));
        return toDto(artisan);
    }

    public ArtisanDto toDto(Artisan artisan) {
        return ArtisanDto.builder()
                .id(artisan.getId())
                .name(artisan.getName())
                .email(artisan.getEmail())
                .city(artisan.getCity())
                .state(artisan.getState())
                .latitude(artisan.getLatitude())
                .longitude(artisan.getLongitude())
                .craft(artisan.getCraft())
                .story(artisan.getStory())
                .yearsOfExperience(artisan.getYearsOfExperience())
                .verified(artisan.isVerified())
                .build();
    }
}
