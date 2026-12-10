
package com.warehouse.inventory_api.service;

import com.warehouse.inventory_api.dto.*;
import com.warehouse.inventory_api.entity.*;
import com.warehouse.inventory_api.exception.*;
import com.warehouse.inventory_api.repository.*;
import java.time.LocalDateTime;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

@Service
public class ProductService {

    private static final Logger log = LoggerFactory.getLogger(ProductService.class);

    private final ProductRepository productRepository;
    private final StockMovementRepository stockMovementRepository;
    private final CategoryRepository categoryRepository;

    public ProductService(ProductRepository productRepository, StockMovementRepository stockMovementRepository, CategoryRepository categoryRepository) {
        this.productRepository = productRepository;
        this.stockMovementRepository = stockMovementRepository;
        this.categoryRepository = categoryRepository;
    }

    // Search products by name, SKU or category
    public List<ProductResponse> search(String name, Long categoryId) {
        String text = name == null ? "" : name.trim().toLowerCase();

        return productRepository.findAll().stream()
                .filter(p -> categoryId == null || p.getCategory().getId().equals(categoryId))
                .filter(p -> p.getName().toLowerCase().contains(text) || p.getSku().toLowerCase().contains(text))
                .map(this::toResponse).toList();
    }

    // Get product with movement history
    public ProductDetailsResponse findById(Long id) {
        Product product = getProduct(id);

        List<MovementResponse> history = stockMovementRepository.findByProductIdOrderByCreatedAtDesc(id)
                .stream()
                .map(m -> new MovementResponse(m.getId(), m.getType(), m.getQuantityChange(), m.getCreatedAt()))
                .toList();

        return new ProductDetailsResponse(toResponse(product), history);
    }

    // Record IN, OUT or ADJUST movement
    public MovementResponse addMovement(Long productId, MovementRequest request) {
        Product product = getProduct(productId);
        String type = request.getType();
        int quantity = request.getQuantity();

        if (!List.of("IN", "OUT", "ADJUST").contains(type))
            throw new BadRequestException("type must be IN, OUT or ADJUST");

        if (type.equals("ADJUST") ? quantity == 0 : quantity <= 0)
            throw new BadRequestException("quantity must be more than 0 (ADJUST cannot be 0)");

        int change = type.equals("OUT") ? -quantity : quantity;
        if (calculateStock(productId) + change < 0)
            throw new ConflictException("Stock would go below zero");

        StockMovement movement = new StockMovement(product, type, change, LocalDateTime.now());
        StockMovement saved = stockMovementRepository.save(movement);

        log.info("Movement {} saved for product {}: {} {}", saved.getId(), productId, type, change);

        return new MovementResponse(saved.getId(), saved.getType(), saved.getQuantityChange(), saved.getCreatedAt());
    }

    // Create product
    public ProductResponse create(ProductRequest request) {
        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new NotFoundException("Category not found"));

        if (productRepository.existsBySku(request.getSku()))
            throw new ConflictException("SKU already exists");

        Product product = new Product(request.getName(), request.getSku(), category, request.getReorderLevel());
        Product saved = productRepository.save(product);

        log.info("Product {} created with SKU {}", saved.getId(), saved.getSku());

        return toResponse(saved);
    }

    // Find products below reorder level
    public List<ProductResponse> findLowStock() {
        return productRepository.findAll().stream()
                .map(this::toResponse)
                .filter(p -> p.getCurrentStock() < p.getReorderLevel())
                .toList();
    }

    // Find product or throw 404
    private Product getProduct(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Product not found"));
    }

    // Convert product to response DTO
    private ProductResponse toResponse(Product p) {
        return new ProductResponse(
                p.getId(), p.getName(), p.getSku(),
                p.getCategory().getId(), p.getCategory().getName(),
                p.getReorderLevel(), calculateStock(p.getId())
        );
    }

    // Calculate stock from movements
    private int calculateStock(Long productId) {
        return stockMovementRepository.findByProductId(productId).stream()
                .mapToInt(StockMovement::getQuantityChange)
                .sum();
    }
}
