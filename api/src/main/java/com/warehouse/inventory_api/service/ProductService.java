package com.warehouse.inventory_api.service;

import com.warehouse.inventory_api.dto.*;
import com.warehouse.inventory_api.entity.*;
import com.warehouse.inventory_api.exception.*;
import com.warehouse.inventory_api.repository.*;
import java.time.LocalDateTime;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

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
        try {
            // No text given -> empty string, which matches every product
            String text = name == null ? "" : name.trim().toLowerCase();

            List<ProductResponse> result = productRepository.findAll().stream()
                    // Keep the product if no category was given, or if its category matches
                    .filter(p -> categoryId == null || p.getCategory().getId().equals(categoryId))
                    // Keep the product if the text is part of its name or SKU (case-insensitive)
                    .filter(p -> p.getName().toLowerCase().contains(text) || p.getSku().toLowerCase().contains(text))
                    // Convert each product to a response with its calculated stock
                    .map(this::toResponse).toList();

            log.info("Search name='{}' categoryId={} returned {} products", name, categoryId, result.size());
            return result;
        } catch (RuntimeException e) {
            logFailure("Search products", e);
            throw e;
        }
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

            log.info("Loaded product {} with {} movements", id, history.size());
            return new ProductDetailsResponse(toResponse(product), history);
        } catch (RuntimeException e) {
            logFailure("Load product " + id, e);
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
        } catch (RuntimeException e) {
            logFailure("Record movement for product " + productId, e);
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
        } catch (RuntimeException e) {
            logFailure("Create product " + request.getSku(), e);
            // Two requests saved the same SKU at once; MySQL's unique key rejected one -> 409, not 500
            if (e instanceof DataIntegrityViolationException)
                throw new ConflictException("SKU already exists");
            throw e;
        }
    }

    // Update name, SKU, category and reorder level (stock is changed only through movements)
    public ProductResponse update(Long id, ProductRequest request) {
        try {
            Product product = getProduct(id);

            Category category = categoryRepository.findById(request.getCategoryId())
                    .orElseThrow(() -> new NotFoundException("Category not found"));

            // SKU must stay unique, but the product may keep its own SKU
            if (productRepository.existsBySkuAndIdNot(request.getSku(), id))
                throw new ConflictException("SKU already exists");

            product.setName(request.getName());
            product.setSku(request.getSku());
            product.setCategory(category);
            product.setReorderLevel(request.getReorderLevel());
            Product saved = productRepository.save(product);

            log.info("Product {} updated", id);
            return toResponse(saved);
        } catch (RuntimeException e) {
            logFailure("Update product " + id, e);
            if (e instanceof DataIntegrityViolationException)
                throw new ConflictException("SKU already exists");
            throw e;
        }
    }

    // Delete a product and its movement history in one transaction
    @Transactional
    public void delete(Long id) {
        try {
            Product product = getProduct(id);

            // The FK has no ON DELETE CASCADE, so the history must go first
            stockMovementRepository.deleteByProductId(id);
            productRepository.delete(product);

            log.info("Product {} deleted with its movements", id);
        } catch (RuntimeException e) {
            logFailure("Delete product " + id, e);
            throw e;
        }
    }

    // Find products whose stock is below their reorder level
    public List<ProductResponse> findLowStock() {
        try {
            List<ProductResponse> result = productRepository.findAll().stream()
                    .map(this::toResponse)
                    // Strictly below: stock equal to the reorder level is not low
                    .filter(p -> p.getCurrentStock() < p.getReorderLevel())
                    .toList();

            log.info("Low-stock check found {} products", result.size());
            return result;
        } catch (RuntimeException e) {
            logFailure("Find low stock", e);
            throw e;
        }
    }

    // Find a product or throw NotFoundException (404)
    private Product getProduct(Long id) {
        try {
            return productRepository.findById(id)
                    .orElseThrow(() -> new NotFoundException("Product not found"));
        } catch (RuntimeException e) {
            logFailure("Get product " + id, e);
            throw e;
        }
    }

    // Convert a product to a response DTO, including its calculated stock
    private ProductResponse toResponse(Product p) {
        try {
            return new ProductResponse(
                    p.getId(), p.getName(), p.getSku(),
                    p.getCategory().getId(), p.getCategory().getName(),
                    p.getReorderLevel(), calculateStock(p.getId())
            );
        } catch (RuntimeException e) {
            logFailure("Build response for product " + p.getId(), e);
            throw e;
        }
    }

    // Current stock = sum of all movements of the product (never stored)
    private int calculateStock(Long productId) {
        try {
            return stockMovementRepository.findByProductId(productId).stream()
                    .mapToInt(StockMovement::getQuantityChange)
                    .sum();
        } catch (RuntimeException e) {
            logFailure("Calculate stock for product " + productId, e);
            throw e;
        }
    }

    // One place that decides the log level for every catch block above
    private void logFailure(String action, RuntimeException e) {
        if (e instanceof NotFoundException || e instanceof BadRequestException || e instanceof ConflictException)
            log.warn("{} rejected: {}", action, e.getMessage()); // client mistake: expected
        else
            log.error("{} failed", action, e); // unexpected: log the full stack trace
    }
}