package com.kaladarshan;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.kaladarshan.model.Product;
import com.kaladarshan.repository.ProductRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.greaterThan;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.startsWith;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class KaladarshanApiIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private ProductRepository productRepository;

    @Test
    void getProducts_returnsPagedSeededCatalog() throws Exception {
        mockMvc.perform(get("/api/products")
                        .param("page", "0")
                        .param("size", "12"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(40))
                .andExpect(jsonPath("$.totalPages").value(4))
                .andExpect(jsonPath("$.page").value(0))
                .andExpect(jsonPath("$.content", hasSize(12)));
    }

    @Test
    void getProducts_filtersByCategoryAndSortsByPrice() throws Exception {
        mockMvc.perform(get("/api/products")
                        .param("category", "POTTERY")
                        .param("sort", "priceAsc"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(5))
                .andExpect(jsonPath("$.content[0].category").value("POTTERY"));
    }

    @Test
    void getProductById_returnsDetailAnd404WhenMissing() throws Exception {
        Product first = productRepository.findAll().get(0);

        mockMvc.perform(get("/api/products/{id}", first.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(first.getId()))
                .andExpect(jsonPath("$.artisan.name").isNotEmpty())
                .andExpect(jsonPath("$.ownershipHistory", hasSize(greaterThan(1))));

        mockMvc.perform(get("/api/products/999999"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404));
    }

    @Test
    void createOrder_reducesStockAndCancelRestoresStock() throws Exception {
        Product product = productRepository.findAll().stream()
                .filter(p -> p.getStock() >= 5)
                .findFirst()
                .orElseThrow();
        int initialStock = product.getStock();

        String payload = """
                {
                  "customerName": "Ananya Sharma",
                  "customerEmail": "ananya@example.com",
                  "items": [
                    { "productId": %d, "quantity": 2 }
                  ],
                  "houseNumber": "14B",
                  "building": "Lotus Residency",
                  "road": "100 Feet Road",
                  "area": "Indiranagar",
                  "landmark": "Near Metro Station",
                  "city": "Bengaluru",
                  "state": "Karnataka",
                  "pinCode": "560038",
                  "latitude": 12.9784,
                  "longitude": 77.6408,
                  "couponCode": "CRAFT10"
                }
                """.formatted(product.getId());

        MvcResult result = mockMvc.perform(post("/api/orders")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.orderNumber", startsWith("KD-")))
                .andExpect(jsonPath("$.status").value("PLACED"))
                .andExpect(jsonPath("$.discount").value(greaterThan(0.0)))
                .andExpect(jsonPath("$.gst").value(greaterThan(0.0)))
                .andExpect(jsonPath("$.totalAmount").value(greaterThan(0.0)))
                .andReturn();

        Product updated = productRepository.findById(product.getId()).orElseThrow();
        assertThat(updated.getStock()).isEqualTo(initialStock - 2);

        JsonNode createdOrder = objectMapper.readTree(result.getResponse().getContentAsString());
        long orderId = createdOrder.get("id").asLong();

        mockMvc.perform(post("/api/orders/{id}/cancel", orderId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CANCELLED"));

        Product restored = productRepository.findById(product.getId()).orElseThrow();
        assertThat(restored.getStock()).isEqualTo(initialStock);
    }

    @Test
    void createOrder_returns409WhenStockIsInsufficient() throws Exception {
        Product product = productRepository.findAll().get(0);
        int requestedQty = product.getStock() + 25;

        String payload = """
                {
                  "customerName": "Rohan Verma",
                  "customerEmail": "rohan@example.com",
                  "items": [
                    { "productId": %d, "quantity": %d }
                  ],
                  "houseNumber": "22",
                  "city": "Jaipur",
                  "state": "Rajasthan",
                  "pinCode": "302001"
                }
                """.formatted(product.getId(), requestedQty);

        mockMvc.perform(post("/api/orders")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409));
    }

    @Test
    void orderStatusProgression_blocksCancelAfterShipped() throws Exception {
        Product product = productRepository.findAll().stream()
                .filter(p -> p.getStock() >= 3)
                .findFirst()
                .orElseThrow();

        String createPayload = """
                {
                  "customerName": "Meera Nair",
                  "customerEmail": "meera.nair@example.com",
                  "items": [
                    { "productId": %d, "quantity": 1 }
                  ],
                  "houseNumber": "7",
                  "city": "Kochi",
                  "state": "Kerala",
                  "pinCode": "682001"
                }
                """.formatted(product.getId());

        MvcResult result = mockMvc.perform(post("/api/orders")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createPayload))
                .andExpect(status().isCreated())
                .andReturn();

        long orderId = objectMapper.readTree(result.getResponse().getContentAsString()).get("id").asLong();

        mockMvc.perform(patch("/api/orders/{id}/status", orderId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"CONFIRMED\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CONFIRMED"));

        mockMvc.perform(patch("/api/orders/{id}/status", orderId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"PACKED\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("PACKED"));

        mockMvc.perform(patch("/api/orders/{id}/status", orderId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"SHIPPED\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("SHIPPED"));

        mockMvc.perform(post("/api/orders/{id}/cancel", orderId))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409));
    }

    @Test
    void nearbyShops_returnsSortedByDistance() throws Exception {
        MvcResult result = mockMvc.perform(get("/api/shops/nearby")
                        .param("lat", "12.9716")
                        .param("lng", "77.5946")
                        .param("radiusKm", "50"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)))
                .andReturn();

        JsonNode shops = objectMapper.readTree(result.getResponse().getContentAsString());
        assertThat(shops.get(0).get("distanceKm").asDouble())
                .isLessThanOrEqualTo(shops.get(1).get("distanceKm").asDouble());
    }

    @Test
    void validateCoupon_computesTenPercentForCraft10() throws Exception {
        mockMvc.perform(post("/api/coupons/validate")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"code\":\"CRAFT10\",\"subtotal\":2000.00}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.valid").value(true))
                .andExpect(jsonPath("$.discountAmount").value(200.0))
                .andExpect(jsonPath("$.finalSubtotal").value(1800.0));
    }

    @Test
    void createOrder_returns400WithFieldErrorsWhenInvalid() throws Exception {
        mockMvc.perform(post("/api/orders")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"customerName\":\"\",\"customerEmail\":\"bad-email\",\"pinCode\":\"01234\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.fieldErrors.customerName").exists())
                .andExpect(jsonPath("$.fieldErrors.customerEmail").exists())
                .andExpect(jsonPath("$.fieldErrors.pinCode").exists());
    }
}
