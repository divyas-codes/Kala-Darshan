package com.kaladarshan.repository;

import com.kaladarshan.model.PartnerShop;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * Repository for physical partner craft shops.
 */
public interface PartnerShopRepository extends JpaRepository<PartnerShop, Long> {
}
