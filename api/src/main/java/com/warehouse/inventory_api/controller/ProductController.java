package com.warehouse.inventory_api.controller;

import com.warehouse.inventory_api.dto.MovementRequest;
import com.warehouse.inventory_api.dto.MovementResponse;
import com.warehouse.inventory_api.dto.ProductDetailsResponse;
import com.warehouse.inventory_api.dto.ProductRequest;
import com.warehouse.inventory_api.dto.ProductResponse;
import com.warehouse.inventory_api.service.ProductService;
import jakarta.validation.Valid;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** HTTP layer for products and movements. The rules live in ProductService. */
@RestController
public class ProductController {

    private static final Logger log = LoggerFactory.getLogger(ProductController.class);

    private final ProductService productService;

    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    /** GET /products?name=&categoryId= (both filters optional). */
    @GetMapping("/products")
    public List<ProductResponse> list(@RequestParam(required = false) String name,
                                      @RequestParam(required = false) Long categoryId) {
        try {
            log.info("GET /products name='{}' categoryId={}", name, categoryId);
            return productService.search(name, categoryId);
        } catch (RuntimeException e) {
            log.error("GET /products failed: {}", e.getMessage());
            throw e;
        }
    }

    /** GET /products/low-stock: stock below reorder level. */
    @GetMapping("/products/low-stock")
    public List<ProductResponse> lowStock() {
        try {
            log.info("GET /products/low-stock");
            return productService.findLowStock();
        } catch (RuntimeException e) {
            log.error("GET /products/low-stock failed: {}", e.getMessage());
            throw e;
        }
    }

    /** GET /products/{id}: one product with movement history. */
    @GetMapping("/products/{id}")
    public ProductDetailsResponse details(@PathVariable Long id) {
        try {
            log.info("GET /products/{}", id);
            return productService.findById(id);
        } catch (RuntimeException e) {
            log.error("GET /products/{} failed: {}", id, e.getMessage());
            throw e;
        }
    }

    /** POST /products: create a product (201). */
    @PostMapping("/products")
    @ResponseStatus(HttpStatus.CREATED)
    public ProductResponse create(@Valid @RequestBody ProductRequest request) {
        try {
            log.info("POST /products sku={}", request.getSku());
            return productService.create(request);
        } catch (RuntimeException e) {
            log.error("POST /products failed: {}", e.getMessage());
            throw e;
        }
    }

    /** PUT /products/{id}: update name, SKU, category and reorder level. */
    @PutMapping("/products/{id}")
    public ProductResponse update(@PathVariable Long id, @Valid @RequestBody ProductRequest request) {
        try {
            log.info("PUT /products/{} sku={}", id, request.getSku());
            return productService.update(id, request);
        } catch (RuntimeException e) {
            log.error("PUT /products/{} failed: {}", id, e.getMessage());
            throw e;
        }
    }

    /** DELETE /products/{id}: delete a product and its movement history (204). */
    @DeleteMapping("/products/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        try {
            log.info("DELETE /products/{}", id);
            productService.delete(id);
        } catch (RuntimeException e) {
            log.error("DELETE /products/{} failed: {}", id, e.getMessage());
            throw e;
        }
    }

    /** POST /products/{id}/movements: record IN, OUT or ADJUST (201). */
    @PostMapping("/products/{id}/movements")
    @ResponseStatus(HttpStatus.CREATED)
    public MovementResponse addMovement(@PathVariable Long id, @Valid @RequestBody MovementRequest request) {
        try {
            log.info("POST /products/{}/movements type={}", id, request.getType());
            return productService.addMovement(id, request);
        } catch (RuntimeException e) {
            log.error("POST /products/{}/movements failed: {}", id, e.getMessage());
            throw e;
        }
    }
}