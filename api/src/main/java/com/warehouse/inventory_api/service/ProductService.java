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