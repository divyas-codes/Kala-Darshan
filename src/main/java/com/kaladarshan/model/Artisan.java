package com.kaladarshan.model;

import jakarta.persistence.*;
import lombok.*;

/**
 * Master craftsperson profile linked to handcrafted products.
 */
@Entity
@Table(name = "artisans")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Artisan {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false)
    private String city;

    @Column(nullable = false)
    private String state;

    @Column(nullable = false)
    private Double latitude;

    @Column(nullable = false)
    private Double longitude;

    @Column(nullable = false)
    private String craft;

    @Column(nullable = false, length = 2000)
    private String story;

    @Column(nullable = false)
    private Integer yearsOfExperience;

    @Column(nullable = false)
    private boolean verified;
}
