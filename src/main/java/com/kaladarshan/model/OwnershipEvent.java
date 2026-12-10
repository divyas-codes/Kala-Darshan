package com.kaladarshan.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;

/**
 * Provenance and ownership history milestone for a craft piece.
 */
@Entity
@Table(name = "ownership_events")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OwnershipEvent {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;

    @Column(name = "event_date", nullable = false)
    private LocalDate date;

    @Column(nullable = false)
    private String ownerName;

    @Column(nullable = false, length = 1000)
    private String description;
}
