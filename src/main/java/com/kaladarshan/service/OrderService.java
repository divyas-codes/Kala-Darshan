package com.kaladarshan.service;

import com.kaladarshan.dto.CreateOrderRequest;
import com.kaladarshan.dto.OrderItemRequest;
import com.kaladarshan.dto.OrderItemResponse;
import com.kaladarshan.dto.OrderResponse;
import com.kaladarshan.exception.InsufficientStockException;
import com.kaladarshan.exception.InvalidOrderStateException;
import com.kaladarshan.exception.ResourceNotFoundException;
import com.kaladarshan.model.Order;
import com.kaladarshan.model.OrderItem;
import com.kaladarshan.model.OrderStatus;
import com.kaladarshan.model.Product;
import com.kaladarshan.repository.OrderRepository;
import com.kaladarshan.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.Year;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Transactional business logic for order creation, stock management, GST/shipping calculation,
 * status progression, and cancellation.
 */
@Service
@RequiredArgsConstructor
public class OrderService {

    private static final BigDecimal GST_RATE = new BigDecimal("0.05");
    private static final BigDecimal FREE_SHIPPING_THRESHOLD = new BigDecimal("2500.00");
    private static final BigDecimal STANDARD_SHIPPING_FEE = new BigDecimal("150.00");

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final CouponService couponService;

    @Transactional
    public OrderResponse createOrder(CreateOrderRequest request) {
        Map<Long, Integer> aggregatedQuantities = new LinkedHashMap<>();
        for (OrderItemRequest itemReq : request.getItems()) {
            aggregatedQuantities.merge(itemReq.getProductId(), itemReq.getQuantity(), Integer::sum);
        }

        List<OrderItem> orderItems = new ArrayList<>();
        BigDecimal subtotal = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);

        for (Map.Entry<Long, Integer> entry : aggregatedQuantities.entrySet()) {
            Long productId = entry.getKey();
            Integer quantity = entry.getValue();

            Product product = productRepository.findById(productId)
                    .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + productId));

            if (product.getStock() < quantity) {
                throw new InsufficientStockException(
                        "Insufficient stock for '" + product.getName() + "': requested "
                                + quantity + ", available " + product.getStock());
            }

            product.setStock(product.getStock() - quantity);
            productRepository.save(product);

            BigDecimal unitPrice = product.getPrice().setScale(2, RoundingMode.HALF_UP);
            BigDecimal lineTotal = unitPrice.multiply(BigDecimal.valueOf(quantity)).setScale(2, RoundingMode.HALF_UP);
            subtotal = subtotal.add(lineTotal);

            OrderItem orderItem = OrderItem.builder()
                    .product(product)
                    .quantity(quantity)
                    .unitPrice(unitPrice)
                    .build();
            orderItems.add(orderItem);
        }

        BigDecimal discount = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        String appliedCouponCode = null;
        if (request.getCouponCode() != null && !request.getCouponCode().isBlank()) {
            discount = couponService.applyCouponForOrder(request.getCouponCode(), subtotal);
            appliedCouponCode = request.getCouponCode().trim().toUpperCase();
        }

        BigDecimal taxableAmount = subtotal.subtract(discount).max(BigDecimal.ZERO).setScale(2, RoundingMode.HALF_UP);
        BigDecimal gst = taxableAmount.multiply(GST_RATE).setScale(2, RoundingMode.HALF_UP);
        BigDecimal shipping = taxableAmount.compareTo(FREE_SHIPPING_THRESHOLD) >= 0
                ? BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP)
                : STANDARD_SHIPPING_FEE;
        BigDecimal totalAmount = taxableAmount.add(gst).add(shipping).setScale(2, RoundingMode.HALF_UP);

        Order order = Order.builder()
                .orderNumber(generateOrderNumber())
                .customerName(request.getCustomerName().trim())
                .customerEmail(request.getCustomerEmail().trim())
                .status(OrderStatus.PLACED)
                .subtotal(subtotal)
                .discount(discount)
                .gst(gst)
                .shipping(shipping)
                .totalAmount(totalAmount)
                .couponCode(appliedCouponCode)
                .houseNumber(request.getHouseNumber().trim())
                .building(trimOrNull(request.getBuilding()))
                .road(trimOrNull(request.getRoad()))
                .area(trimOrNull(request.getArea()))
                .landmark(trimOrNull(request.getLandmark()))
                .city(request.getCity().trim())
                .state(request.getState().trim())
                .pinCode(request.getPinCode().trim())
                .latitude(request.getLatitude())
                .longitude(request.getLongitude())
                .createdAt(LocalDateTime.now())
                .build();

        for (OrderItem item : orderItems) {
            item.setOrder(order);
            order.getItems().add(item);
        }

        Order savedOrder = orderRepository.save(order);
        return toOrderResponse(savedOrder);
    }

    @Transactional(readOnly = true)
    public OrderResponse getOrderById(Long id) {
        Order order = orderRepository.findWithItemsById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + id));
        return toOrderResponse(order);
    }

    @Transactional
    public OrderResponse updateOrderStatus(Long id, OrderStatus targetStatus) {
        Order order = orderRepository.findWithItemsById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + id));

        OrderStatus currentStatus = order.getStatus();

        if (currentStatus == OrderStatus.DELIVERED || currentStatus == OrderStatus.CANCELLED) {
            throw new InvalidOrderStateException(
                    "Order " + order.getOrderNumber() + " is already in terminal state " + currentStatus);
        }

        if (targetStatus == OrderStatus.CANCELLED) {
            if (!isCancellable(currentStatus)) {
                throw new InvalidOrderStateException(
                        "Order cannot be cancelled once status is " + currentStatus);
            }
            restoreStock(order);
            order.setStatus(OrderStatus.CANCELLED);
            return toOrderResponse(orderRepository.save(order));
        }

        OrderStatus expectedNext = getNextStatus(currentStatus);
        if (targetStatus != expectedNext) {
            throw new InvalidOrderStateException(
                    "Invalid status transition from " + currentStatus + " to " + targetStatus
                            + ". Next allowed status is " + expectedNext);
        }

        order.setStatus(targetStatus);
        return toOrderResponse(orderRepository.save(order));
    }

    @Transactional
    public OrderResponse cancelOrder(Long id) {
        Order order = orderRepository.findWithItemsById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + id));

        OrderStatus currentStatus = order.getStatus();
        if (!isCancellable(currentStatus)) {
            throw new InvalidOrderStateException(
                    "Order " + order.getOrderNumber() + " cannot be cancelled in status " + currentStatus);
        }

        restoreStock(order);
        order.setStatus(OrderStatus.CANCELLED);
        return toOrderResponse(orderRepository.save(order));
    }

    private boolean isCancellable(OrderStatus status) {
        return status == OrderStatus.PLACED
                || status == OrderStatus.CONFIRMED
                || status == OrderStatus.PACKED;
    }

    private OrderStatus getNextStatus(OrderStatus current) {
        return switch (current) {
            case PLACED -> OrderStatus.CONFIRMED;
            case CONFIRMED -> OrderStatus.PACKED;
            case PACKED -> OrderStatus.SHIPPED;
            case SHIPPED -> OrderStatus.OUT_FOR_DELIVERY;
            case OUT_FOR_DELIVERY -> OrderStatus.DELIVERED;
            case DELIVERED, CANCELLED -> null;
        };
    }

    private void restoreStock(Order order) {
        for (OrderItem item : order.getItems()) {
            Product product = item.getProduct();
            product.setStock(product.getStock() + item.getQuantity());
            productRepository.save(product);
        }
    }

    private String generateOrderNumber() {
        String suffix = UUID.randomUUID().toString().replace("-", "").substring(0, 8).toUpperCase();
        return "KD-" + Year.now().getValue() + "-" + suffix;
    }

    private String trimOrNull(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return value.trim();
    }

    private OrderResponse toOrderResponse(Order order) {
        List<OrderItemResponse> itemResponses = order.getItems().stream()
                .map(item -> OrderItemResponse.builder()
                        .productId(item.getProduct().getId())
                        .productName(item.getProduct().getName())
                        .imageUrl(item.getProduct().getImageUrl())
                        .quantity(item.getQuantity())
                        .unitPrice(item.getUnitPrice())
                        .lineTotal(item.getUnitPrice().multiply(BigDecimal.valueOf(item.getQuantity()))
                                .setScale(2, RoundingMode.HALF_UP))
                        .build())
                .toList();

        return OrderResponse.builder()
                .id(order.getId())
                .orderNumber(order.getOrderNumber())
                .customerName(order.getCustomerName())
                .customerEmail(order.getCustomerEmail())
                .status(order.getStatus())
                .subtotal(order.getSubtotal())
                .discount(order.getDiscount())
                .gst(order.getGst())
                .shipping(order.getShipping())
                .totalAmount(order.getTotalAmount())
                .couponCode(order.getCouponCode())
                .houseNumber(order.getHouseNumber())
                .building(order.getBuilding())
                .road(order.getRoad())
                .area(order.getArea())
                .landmark(order.getLandmark())
                .city(order.getCity())
                .state(order.getState())
                .pinCode(order.getPinCode())
                .latitude(order.getLatitude())
                .longitude(order.getLongitude())
                .createdAt(order.getCreatedAt())
                .items(itemResponses)
                .build();
    }
}
