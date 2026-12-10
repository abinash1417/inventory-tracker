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


@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final StockMovementRepository stockMovementRepository;

    public ProductService(ProductRepository productRepository,
                          StockMovementRepository stockMovementRepository) {
        this.productRepository = productRepository;
        this.stockMovementRepository = stockMovementRepository;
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
            return null;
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