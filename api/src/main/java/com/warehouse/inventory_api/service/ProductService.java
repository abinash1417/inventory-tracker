package com.warehouse.inventory_api.service;

import com.warehouse.inventory_api.dto.ProductResponse;
import com.warehouse.inventory_api.entity.Product;
import com.warehouse.inventory_api.entity.StockMovement;
import com.warehouse.inventory_api.repository.ProductRepository;
import com.warehouse.inventory_api.repository.StockMovementRepository;
import java.util.ArrayList;
import java.util.List;
import org.springframework.stereotype.Service;
import com.warehouse.inventory_api.dto.MovementResponse;
import com.warehouse.inventory_api.dto.ProductDetailsResponse;
import java.util.Optional;
import com.warehouse.inventory_api.dto.MovementRequest;
import java.time.LocalDateTime;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import com.warehouse.inventory_api.dto.ProductRequest;
import com.warehouse.inventory_api.entity.Category;
import com.warehouse.inventory_api.repository.CategoryRepository;


@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final StockMovementRepository stockMovementRepository;
    private final CategoryRepository categoryRepository;


    public ProductService(ProductRepository productRepository,
                          StockMovementRepository stockMovementRepository,
                          CategoryRepository categoryRepository) {
        this.productRepository = productRepository;
        this.stockMovementRepository = stockMovementRepository;
        this.categoryRepository = categoryRepository;
    }

    public List<ProductResponse> search(String name, Long categoryId) {
        List<Product> products = productRepository.findAll();
        List<ProductResponse> result = new ArrayList<>();

        for (Product product : products) {
            boolean matches = true;

            // Category filter
            if (categoryId != null) {
                if (!product.getCategory().getId().equals(categoryId)) {
                    matches = false;
                }
            }

            // Search text
            if (name != null && !name.isBlank()) {
                String text = name.toLowerCase();
                boolean nameMatches = product.getName().toLowerCase().contains(text);
                boolean skuMatches = product.getSku().toLowerCase().contains(text);

                if (!nameMatches && !skuMatches) {
                    matches = false;
                }
            }

            if (matches) {
                int stock = calculateStock(product.getId());

                ProductResponse response = new ProductResponse(
                        product.getId(),
                        product.getName(),
                        product.getSku(),
                        product.getCategory().getId(),
                        product.getCategory().getName(),
                        product.getReorderLevel(),
                        stock);

                result.add(response);
            }
        }

        return result;
    }

    public ProductDetailsResponse findById(Long id) {
        Optional<Product> found = productRepository.findById(id);

        if (found.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found");
        }

        Product product = found.get();
        int stock = calculateStock(product.getId());

        ProductResponse productResponse = new ProductResponse(
                product.getId(),
                product.getName(),
                product.getSku(),
                product.getCategory().getId(),
                product.getCategory().getName(),
                product.getReorderLevel(),
                stock);

        List<StockMovement> movements =
                stockMovementRepository.findByProductIdOrderByCreatedAtDesc(id);
        List<MovementResponse> history = new ArrayList<>();

        for (StockMovement movement : movements) {
            history.add(new MovementResponse(
                    movement.getId(),
                    movement.getType(),
                    movement.getQuantityChange(),
                    movement.getCreatedAt()));
        }

        return new ProductDetailsResponse(productResponse, history);
    }

    public MovementResponse addMovement(Long productId, MovementRequest request) {
        Optional<Product> found = productRepository.findById(productId);

        if (found.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found");
        }

        String type = request.getType();
        int quantity = request.getQuantity();
        int change;

        if (type.equals("IN")) {
            if (quantity <= 0) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "IN quantity must be more than 0");
            }
            change = quantity;
        } else if (type.equals("OUT")) {
            if (quantity <= 0) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "OUT quantity must be more than 0");
            }
            change = -quantity;
        } else if (type.equals("ADJUST")) {
            if (quantity == 0) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "ADJUST quantity cannot be 0");
            }
            change = quantity;
        } else {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "type must be IN, OUT or ADJUST");
        }

        int currentStock = calculateStock(productId);

        if (currentStock + change < 0) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Stock would go below zero");
        }

        StockMovement movement = new StockMovement();
        movement.setProduct(found.get());
        movement.setType(type);
        movement.setQuantityChange(change);
        movement.setCreatedAt(LocalDateTime.now());

        StockMovement saved = stockMovementRepository.save(movement);

        return new MovementResponse(
                saved.getId(),
                saved.getType(),
                saved.getQuantityChange(),
                saved.getCreatedAt());
    }

    public ProductResponse create(ProductRequest request) {
        Optional<Category> category = categoryRepository.findById(request.getCategoryId());

        if (category.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Category not found");
        }

        if (productRepository.existsBySku(request.getSku())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "SKU already exists");
        }

        Product product = new Product();
        product.setName(request.getName());
        product.setSku(request.getSku());
        product.setCategory(category.get());
        product.setReorderLevel(request.getReorderLevel());

        Product saved = productRepository.save(product);

        return new ProductResponse(
                saved.getId(),
                saved.getName(),
                saved.getSku(),
                saved.getCategory().getId(),
                saved.getCategory().getName(),
                saved.getReorderLevel(),
                0);
    }

    public List<ProductResponse> findLowStock() {
        List<Product> products = productRepository.findAll();
        List<ProductResponse> result = new ArrayList<>();

        for (Product product : products) {
            int stock = calculateStock(product.getId());

            if (stock < product.getReorderLevel()) {
                ProductResponse response = new ProductResponse(
                        product.getId(),
                        product.getName(),
                        product.getSku(),
                        product.getCategory().getId(),
                        product.getCategory().getName(),
                        product.getReorderLevel(),
                        stock);

                result.add(response);
            }
        }

        return result;
    }

    // Current stock = sum of all movements of the product
    private int calculateStock(Long productId) {
        List<StockMovement> movements = stockMovementRepository.findByProductId(productId);
        int total = 0;

        for (StockMovement movement : movements) {
            total = total + movement.getQuantityChange();
        }

        return total;
    }
}