package com.kaladarshan.repository;

import com.kaladarshan.model.OwnershipEvent;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

/**
 * Repository for product provenance and ownership history events.
 */
public interface OwnershipEventRepository extends JpaRepository<OwnershipEvent, Long> {

    List<OwnershipEvent> findByProductIdOrderByDateAsc(Long productId);
}
