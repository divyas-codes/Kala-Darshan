package com.kaladarshan.service;

import com.kaladarshan.dto.CreateReviewRequest;
import com.kaladarshan.dto.OwnershipEventDto;
import com.kaladarshan.dto.PagedResponse;
import com.kaladarshan.dto.ProductDetailDto;
import com.kaladarshan.dto.ProductDto;
import com.kaladarshan.dto.ReviewDto;
import com.kaladarshan.exception.BadRequestException;
import com.kaladarshan.exception.ResourceNotFoundException;
import com.kaladarshan.model.CraftCategory;
import com.kaladarshan.model.OwnershipEvent;
import com.kaladarshan.model.Product;
import com.kaladarshan.model.Review;
import com.kaladarshan.repository.OwnershipEventRepository;
import com.kaladarshan.repository.ProductRepository;
import com.kaladarshan.repository.ReviewRepository;
import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Predicate;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/**
 * Business logic for catalog filtering, product details, provenance, and customer reviews.
 */
@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;
    private final OwnershipEventRepository ownershipEventRepository;
    private final ReviewRepository reviewRepository;
    private final ArtisanService artisanService;

    @Transactional(readOnly = true)
    public PagedResponse<ProductDto> getProducts(
            CraftCategory category,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            String search,
            String sort,
            int page,
            int size) {

        if (minPrice != null && maxPrice != null && minPrice.compareTo(maxPrice) > 0) {
            throw new BadRequestException("minPrice cannot be greater than maxPrice");
        }

        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), 100);
        Pageable pageable = PageRequest.of(safePage, safeSize, resolveSort(sort));

        Specification<Product> spec = buildSpecification(category, minPrice, maxPrice, search);
        Page<Product> productPage = productRepository.findAll(spec, pageable);

        List<ProductDto> content = productPage.getContent().stream()
                .map(this::toProductDto)
                .toList();

        return PagedResponse.<ProductDto>builder()
                .content(content)
                .totalElements(productPage.getTotalElements())
                .totalPages(productPage.getTotalPages())
                .page(productPage.getNumber())
                .build();
    }

    @Transactional(readOnly = true)
    public ProductDetailDto getProductById(Long id) {
        Product product = productRepository.findWithArtisanById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));

        List<OwnershipEventDto> ownershipHistory = ownershipEventRepository.findByProductIdOrderByDateAsc(id)
                .stream()
                .map(this::toOwnershipEventDto)
                .toList();

        List<ReviewDto> reviews = reviewRepository.findByProductIdOrderByCreatedAtDesc(id)
                .stream()
                .map(this::toReviewDto)
                .toList();

        return ProductDetailDto.builder()
                .id(product.getId())
                .name(product.getName())
                .description(product.getDescription())
                .category(product.getCategory())
                .price(product.getPrice())
                .originalPrice(product.getOriginalPrice())
                .stock(product.getStock())
                .rating(product.getRating())
                .reviewCount(product.getReviewCount())
                .materials(product.getMaterials())
                .dimensions(product.getDimensions())
                .careInstructions(product.getCareInstructions())
                .hoursOfWork(product.getHoursOfWork())
                .ecoScore(product.getEcoScore())
                .imageUrl(product.getImageUrl())
                .model3dUrl(product.getModel3dUrl())
                .createdAt(product.getCreatedAt())
                .artisan(artisanService.toDto(product.getArtisan()))
                .ownershipHistory(ownershipHistory)
                .reviews(reviews)
                .build();
    }

    @Transactional(readOnly = true)
    public List<ReviewDto> getReviews(Long productId) {
        if (!productRepository.existsById(productId)) {
            throw new ResourceNotFoundException("Product not found with id: " + productId);
        }
        return reviewRepository.findByProductIdOrderByCreatedAtDesc(productId)
                .stream()
                .map(this::toReviewDto)
                .toList();
    }

    @Transactional
    public ReviewDto addReview(Long productId, CreateReviewRequest request) {
        Product product = productRepository.findWithArtisanById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + productId));

        Review review = Review.builder()
                .product(product)
                .reviewerName(request.getReviewerName().trim())
                .stars(request.getStars())
                .text(request.getText().trim())
                .verifiedPurchase(request.isVerifiedPurchase())
                .createdAt(LocalDateTime.now())
                .build();

        Review saved = reviewRepository.save(review);

        List<Review> allReviews = reviewRepository.findByProductIdOrderByCreatedAtDesc(productId);
        double average = allReviews.stream()
                .mapToInt(Review::getStars)
                .average()
                .orElse(0.0);
        product.setRating(Math.round(average * 100.0) / 100.0);
        product.setReviewCount(allReviews.size());
        productRepository.save(product);

        return toReviewDto(saved);
    }

    private Specification<Product> buildSpecification(
            CraftCategory category,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            String search) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (category != null) {
                predicates.add(cb.equal(root.get("category"), category));
            }
            if (minPrice != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("price"), minPrice));
            }
            if (maxPrice != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("price"), maxPrice));
            }
            if (search != null && !search.isBlank()) {
                String pattern = "%" + search.trim().toLowerCase(Locale.ROOT) + "%";
                var artisanJoin = root.join("artisan", JoinType.INNER);
                Predicate nameMatch = cb.like(cb.lower(root.get("name")), pattern);
                Predicate descMatch = cb.like(cb.lower(root.get("description")), pattern);
                Predicate materialMatch = cb.like(cb.lower(root.get("materials")), pattern);
                Predicate artisanNameMatch = cb.like(cb.lower(artisanJoin.get("name")), pattern);
                Predicate artisanCityMatch = cb.like(cb.lower(artisanJoin.get("city")), pattern);
                predicates.add(cb.or(nameMatch, descMatch, materialMatch, artisanNameMatch, artisanCityMatch));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }

    private Sort resolveSort(String sort) {
        if (sort == null || sort.isBlank() || "newest".equalsIgnoreCase(sort)) {
            return Sort.by(Sort.Direction.DESC, "createdAt").and(Sort.by(Sort.Direction.DESC, "id"));
        }
        return switch (sort) {
            case "priceAsc" -> Sort.by(Sort.Direction.ASC, "price").and(Sort.by(Sort.Direction.ASC, "id"));
            case "priceDesc" -> Sort.by(Sort.Direction.DESC, "price").and(Sort.by(Sort.Direction.ASC, "id"));
            case "rating" -> Sort.by(Sort.Direction.DESC, "rating").and(Sort.by(Sort.Direction.DESC, "reviewCount"));
            default -> throw new BadRequestException("Unsupported sort parameter: " + sort
                    + ". Allowed values: newest, priceAsc, priceDesc, rating");
        };
    }

    private ProductDto toProductDto(Product product) {
        return ProductDto.builder()
                .id(product.getId())
                .name(product.getName())
                .description(product.getDescription())
                .category(product.getCategory())
                .price(product.getPrice())
                .originalPrice(product.getOriginalPrice())
                .stock(product.getStock())
                .rating(product.getRating())
                .reviewCount(product.getReviewCount())
                .materials(product.getMaterials())
                .dimensions(product.getDimensions())
                .careInstructions(product.getCareInstructions())
                .hoursOfWork(product.getHoursOfWork())
                .ecoScore(product.getEcoScore())
                .imageUrl(product.getImageUrl())
                .model3dUrl(product.getModel3dUrl())
                .createdAt(product.getCreatedAt())
                .artisan(artisanService.toDto(product.getArtisan()))
                .build();
    }

    private OwnershipEventDto toOwnershipEventDto(OwnershipEvent event) {
        return OwnershipEventDto.builder()
                .id(event.getId())
                .date(event.getDate())
                .ownerName(event.getOwnerName())
                .description(event.getDescription())
                .build();
    }

    private ReviewDto toReviewDto(Review review) {
        return ReviewDto.builder()
                .id(review.getId())
                .productId(review.getProduct().getId())
                .reviewerName(review.getReviewerName())
                .stars(review.getStars())
                .text(review.getText())
                .verifiedPurchase(review.isVerifiedPurchase())
                .createdAt(review.getCreatedAt())
                .build();
    }
}
