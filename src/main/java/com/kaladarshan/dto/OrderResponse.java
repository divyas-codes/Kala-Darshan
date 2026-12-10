package com.kaladarshan.dto;

import com.kaladarshan.model.OrderStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Full order response including pricing breakdown, status, address, and items.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OrderResponse {

    private Long id;
    private String orderNumber;
    private String customerName;
    private String customerEmail;
    private OrderStatus status;
    private BigDecimal subtotal;
    private BigDecimal discount;
    private BigDecimal gst;
    private BigDecimal shipping;
    private BigDecimal totalAmount;
    private String couponCode;
    private String houseNumber;
    private String building;
    private String road;
    private String area;
    private String landmark;
    private String city;
    private String state;
    private String pinCode;
    private Double latitude;
    private Double longitude;
    private LocalDateTime createdAt;
    private List<OrderItemResponse> items;
}
