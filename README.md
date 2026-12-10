# Kaladarshan Spring Boot 3 REST API

Java 17 + Spring Boot 3.3.5 REST backend for the **Kaladarshan** Indian handicraft marketplace, backed by an in-memory H2 database.

## Prerequisites
- Java 17 (JDK 17+)
- Maven 3.9+

## Project Structure

```text
backend/
├── pom.xml
├── README.md
└── src/
    ├── main/
    │   ├── java/com/kaladarshan/
    │   │   ├── KaladarshanApplication.java
    │   │   ├── config/
    │   │   │   ├── CorsConfig.java
    │   │   │   └── DataSeeder.java
    │   │   ├── controller/
    │   │   │   ├── ArtisanController.java
    │   │   │   ├── CouponController.java
    │   │   │   ├── OrderController.java
    │   │   │   ├── ProductController.java
    │   │   │   └── ShopController.java
    │   │   ├── dto/
    │   │   ├── exception/
    │   │   │   ├── ApiErrorResponse.java
    │   │   │   ├── BadRequestException.java
    │   │   │   ├── GlobalExceptionHandler.java
    │   │   │   ├── InsufficientStockException.java
    │   │   │   ├── InvalidOrderStateException.java
    │   │   │   └── ResourceNotFoundException.java
    │   │   ├── model/
    │   │   ├── repository/
    │   │   ├── service/
    │   │   └── util/
    │   │       └── GeoUtils.java
    │   └── resources/
    │       └── application.properties
    └── test/java/com/kaladarshan/
        ├── KaladarshanApiIntegrationTest.java
        └── util/
            └── GeoUtilsTest.java
```

## Run Locally

```bash
cd backend
mvn spring-boot:run
```

The API starts on `http://localhost:8080`.

### Run Tests

```bash
cd backend
mvn test
```

## H2 Database Console
- URL: `http://localhost:8080/h2-console`
- JDBC URL: `jdbc:h2:mem:kaladarshan`
- Username: `sa`
- Password: *(leave blank)*

On startup, `DataSeeder` automatically populates:
- **12 verified artisans** across 12 Indian cities
- **40 handcrafted products** across 8 categories (`POTTERY`, `WEAVING`, `WOOD_CARVING`, `JEWELRY`, `EMBROIDERY`, `METALWORK`, `PAINTINGS`, `BIDRIWARE`)
- **2–3 provenance `OwnershipEvent`s** per product
- **Sample customer `Review`s** with aggregated product ratings
- **15 `PartnerShop`s** across 12 Indian cities with GPS coordinates
- **Coupons**: `CRAFT10` (10% off), `HERITAGE15` (15% off orders ≥ ₹5,000), `WELCOME250` (₹250 flat off orders ≥ ₹1,500)

## REST API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/products` | Filter (`category`, `minPrice`, `maxPrice`, `search`), sort (`newest`, `priceAsc`, `priceDesc`, `rating`), and paginate (`page`, `size`) |
| `GET` | `/api/products/{id}` | Get product details, artisan profile, provenance history, and reviews |
| `GET` | `/api/products/{id}/reviews` | List reviews for a product |
| `POST` | `/api/products/{id}/reviews` | Submit a review and recalculate product rating |
| `GET` | `/api/artisans` | List all artisans |
| `GET` | `/api/artisans/{id}` | Get artisan profile by ID |
| `GET` | `/api/shops/nearby?lat=&lng=&radiusKm=` | Discover partner shops sorted by Haversine distance (`distanceKm`) |
| `POST` | `/api/orders` | Create an order (validates & reduces stock, applies coupon, adds 5% GST & shipping) |
| `GET` | `/api/orders/{id}` | Retrieve order details and line items |
| `PATCH` | `/api/orders/{id}/status` | Advance status (`PLACED -> CONFIRMED -> PACKED -> SHIPPED -> OUT_FOR_DELIVERY -> DELIVERED`) |
| `POST` | `/api/orders/{id}/cancel` | Cancel an order (`PLACED`, `CONFIRMED`, or `PACKED` only) and restore stock |
| `POST` | `/api/coupons/validate` | Validate a coupon against an order subtotal |

## Sample `curl` Commands

### 1. List products with filters
```bash
curl "http://localhost:8080/api/products?category=POTTERY&sort=priceAsc&page=0&size=12"
```

### 2. Get nearby partner shops
```bash
curl "http://localhost:8080/api/shops/nearby?lat=12.9716&lng=77.5946&radiusKm=50"
```

### 3. Validate coupon `CRAFT10`
```bash
curl -X POST http://localhost:8080/api/coupons/validate \
  -H "Content-Type: application/json" \
  -d '{"code":"CRAFT10","subtotal":2450.00}'
```

### 4. Place an order
```bash
curl -X POST http://localhost:8080/api/orders \
  -H "Content-Type: application/json" \
  -d '{
    "customerName": "Ananya Sharma",
    "customerEmail": "ananya@example.com",
    "items": [{"productId": 1, "quantity": 1}],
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
  }'
```

### 5. Advance order status or cancel
```bash
curl -X PATCH http://localhost:8080/api/orders/1/status \
  -H "Content-Type: application/json" \
  -d '{"status":"CONFIRMED"}'

curl -X POST http://localhost:8080/api/orders/1/cancel
```
