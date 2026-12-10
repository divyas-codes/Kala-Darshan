package com.kaladarshan.repository;

import com.kaladarshan.model.Artisan;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * Repository for artisan master profiles.
 */
public interface ArtisanRepository extends JpaRepository<Artisan, Long> {
}
