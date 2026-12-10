package com.kaladarshan.model;

import jakarta.persistence.*;
import lombok.*;

/**
 * Physical craft cooperative or partner studio outlet with coordinates for nearby discovery.
 */
@Entity
@Table(name = "partner_shops")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PartnerShop {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, length = 500)
    private String address;

    @Column(nullable = false)
    private String city;

    @Column(nullable = false)
    private Double latitude;

    @Column(nullable = false)
    private Double longitude;

    @Column(nullable = false)
    private String phone;

    @Column(nullable = false)
    private String openingHours;

    @Column(nullable = false, length = 500)
    private String craftsSold;
}
