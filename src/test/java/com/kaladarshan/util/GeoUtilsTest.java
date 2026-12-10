package com.kaladarshan.util;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class GeoUtilsTest {

    @Test
    void haversineKm_calculatesDistanceBetweenBengaluruAndChennai() {
        double distance = GeoUtils.haversineKm(12.9716, 77.5946, 13.0827, 80.2707);
        assertThat(distance).isBetween(285.0, 295.0);
    }

    @Test
    void haversineKm_returnsZeroForIdenticalCoordinates() {
        double distance = GeoUtils.haversineKm(28.6139, 77.2090, 28.6139, 77.2090);
        assertThat(distance).isEqualTo(0.0);
    }
}
