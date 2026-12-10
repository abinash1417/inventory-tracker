package com.warehouse.inventory_api.controller;

import com.warehouse.inventory_api.dto.ProductResponse;
import com.warehouse.inventory_api.service.ProductService;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import com.warehouse.inventory_api.dto.ProductDetailsResponse;
import org.springframework.web.bind.annotation.PathVariable;
import com.warehouse.inventory_api.dto.MovementRequest;
import com.warehouse.inventory_api.dto.MovementResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import com.warehouse.inventory_api.dto.ProductRequest;

@RestController
public class ProductController {

    private final ProductService productService;

    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    @GetMapping("/products")
    public List<ProductResponse> list(
            @RequestParam(required = false) String name,
            @RequestParam(required = false) Long categoryId) {
        return productService.search(name, categoryId);
    }

    @GetMapping("/products/{id}")
    public ProductDetailsResponse details(@PathVariable Long id) {
        return productService.findById(id);
    }
    @PostMapping("/products/{id}/movements")
    @ResponseStatus(HttpStatus.CREATED)
    public MovementResponse addMovement(@PathVariable Long id,
                                        @Valid @RequestBody MovementRequest request) {
        return productService.addMovement(id, request);
    }

    @PostMapping("/products")
    @ResponseStatus(HttpStatus.CREATED)
    public ProductResponse create(@Valid @RequestBody ProductRequest request) {
        return productService.create(request);
    }

    @GetMapping("/products/low-stock")
    public List<ProductResponse> lowStock() {
        return productService.findLowStock();
    }
}