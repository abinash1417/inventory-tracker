package com.warehouse.inventory_api.service;

import com.warehouse.inventory_api.dto.*;
import com.warehouse.inventory_api.entity.*;
import com.warehouse.inventory_api.exception.*;
import com.warehouse.inventory_api.repository.*;
import java.time.LocalDateTime;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataAccessException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;

/** Business rules for products and stock movements. */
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

    // Search products by name, SKU or category. Both filters are optional.
    public List<ProductResponse> search(String name, Long categoryId) {
        // No text given -> empty string, which matches every product
        String text = name == null ? "" : name.trim().toLowerCase();

        return productRepository.findAll().stream()
                // Keep the product if no category was given, or if its category matches
                .filter(p -> categoryId == null || p.getCategory().getId().equals(categoryId))
                // Keep the product if the text is part of its name or SKU (case-insensitive)
                .filter(p -> p.getName().toLowerCase().contains(text) || p.getSku().toLowerCase().contains(text))
                // Convert each product to a response with its calculated stock
                .map(this::toResponse).toList();
    }

    // Get one product with its movement history (newest first)
    public ProductDetailsResponse findById(Long id) {
        try {
            // Throws NotFoundException (404) if the id does not exist
            Product product = getProduct(id);

            // Convert each movement entity to a response DTO
            List<MovementResponse> history = stockMovementRepository.findByProductIdOrderByCreatedAtDesc(id)
                    .stream()
                    .map(m -> new MovementResponse(m.getId(), m.getType(), m.getQuantityChange(), m.getCreatedAt()))
                    .toList();

            return new ProductDetailsResponse(toResponse(product), history);
        } catch (NotFoundException e) {
            // Client asked for an unknown id: expected, so warn only; handler returns 404
            log.warn("Product {} not found", id);
            throw e;
        } catch (DataAccessException e) {
            // Database problem: unexpected, so log the full stack trace
            log.error("Database error while loading product {}", id, e);
            throw e;
        }
    }

    // Record an IN, OUT or ADJUST movement
    public MovementResponse addMovement(Long productId, MovementRequest request) {
        try {
            // Throws NotFoundException (404) if the product does not exist
            Product product = getProduct(productId);
            String type = request.getType();
            int quantity = request.getQuantity();

            // Only these three types are allowed
            if (!List.of("IN", "OUT", "ADJUST").contains(type))
                throw new BadRequestException("type must be IN, OUT or ADJUST");

            // ADJUST can be negative but not 0; IN and OUT must be above 0
            if (type.equals("ADJUST") ? quantity == 0 : quantity <= 0)
                throw new BadRequestException("quantity must be more than 0 (ADJUST cannot be 0)");

            // The user types a normal number; OUT is saved as a negative number
            int change = type.equals("OUT") ? -quantity : quantity;

            // Stock must never go below zero (409)
            if (calculateStock(productId) + change < 0)
                throw new ConflictException("Stock would go below zero");

            // createdAt is passed in because the entity does not fill it automatically
            StockMovement saved = stockMovementRepository.save(new StockMovement(product, type, change, LocalDateTime.now()));

            log.info("Movement {} saved for product {}: {} {}", saved.getId(), productId, type, change);

            return new MovementResponse(saved.getId(), saved.getType(), saved.getQuantityChange(), saved.getCreatedAt());
        } catch (NotFoundException | BadRequestException | ConflictException e) {
            // Client mistakes: log with context, then rethrow the SAME exception so the handler returns 404/400/409
            log.warn("Movement rejected for product {}: {}", productId, e.getMessage());
            throw e;
        } catch (DataAccessException e) {
            // Database problem while saving: unexpected, log the full stack trace
            log.error("Database error while saving movement for product {}", productId, e);
            throw e;
        }
    }

    // Create a new product
    public ProductResponse create(ProductRequest request) {
        try {
            // The category must exist, otherwise 404
            Category category = categoryRepository.findById(request.getCategoryId())
                    .orElseThrow(() -> new NotFoundException("Category not found"));

            // SKU must be unique, otherwise 409
            if (productRepository.existsBySku(request.getSku()))
                throw new ConflictException("SKU already exists");

            Product saved = productRepository.save(
                    new Product(request.getName(), request.getSku(), category, request.getReorderLevel()));

            log.info("Product {} created with SKU {}", saved.getId(), saved.getSku());

            // A new product has no movements, so its stock is 0
            return toResponse(saved);
        } catch (NotFoundException | ConflictException e) {
            // Client mistakes: warn, then rethrow so the handler returns 404/409
            log.warn("Product not created: {}", e.getMessage());
            throw e;
        } catch (DataIntegrityViolationException e) {
            // Two requests saved the same SKU at the same time; MySQL's unique key rejected one
            log.warn("Duplicate SKU rejected by the database: {}", request.getSku());
            throw new ConflictException("SKU already exists");
        } catch (DataAccessException e) {
            // Any other database problem: unexpected
            log.error("Database error while creating product {}", request.getSku(), e);
            throw e;
        }
    }

    // Find products whose stock is below their reorder level
    public List<ProductResponse> findLowStock() {
        return productRepository.findAll().stream()
                .map(this::toResponse)
                // Strictly below: stock equal to the reorder level is not low
                .filter(p -> p.getCurrentStock() < p.getReorderLevel())
                .toList();
    }

    // Find a product or throw NotFoundException (404)
    private Product getProduct(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Product not found"));
    }

    // Convert a product to a response DTO, including its calculated stock
    private ProductResponse toResponse(Product p) {
        return new ProductResponse(
                p.getId(), p.getName(), p.getSku(),
                p.getCategory().getId(), p.getCategory().getName(),
                p.getReorderLevel(), calculateStock(p.getId())
        );
    }

    // Current stock = sum of all movements of the product (never stored)
    private int calculateStock(Long productId) {
        return stockMovementRepository.findByProductId(productId).stream()
                .mapToInt(StockMovement::getQuantityChange)
                .sum();
    }
}