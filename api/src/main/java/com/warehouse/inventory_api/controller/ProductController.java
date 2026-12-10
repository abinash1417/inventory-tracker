package com.warehouse.inventory_api.controller;

import com.warehouse.inventory_api.dto.MovementRequest;
import com.warehouse.inventory_api.dto.MovementResponse;
import com.warehouse.inventory_api.dto.ProductDetailsResponse;
import com.warehouse.inventory_api.dto.ProductRequest;
import com.warehouse.inventory_api.dto.ProductResponse;
import com.warehouse.inventory_api.service.ProductService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** HTTP layer for products and movements. The rules live in ProductService. */
@RestController
public class ProductController {

    private final ProductService productService;

    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    /** GET /products?name=&categoryId= (both filters optional). */
    @GetMapping("/products")
    public List<ProductResponse> list(@RequestParam(required = false) String name,
                                      @RequestParam(required = false) Long categoryId) {
        return productService.search(name, categoryId);
    }

    /** GET /products/low-stock: stock below reorder level. */
    @GetMapping("/products/low-stock")
    public List<ProductResponse> lowStock() {
        return productService.findLowStock();
    }

    /** GET /products/{id}: one product with movement history. */
    @GetMapping("/products/{id}")
    public ProductDetailsResponse details(@PathVariable Long id) {
        return productService.findById(id);
    }

    /** POST /products: create a product (201). */
    @PostMapping("/products")
    @ResponseStatus(HttpStatus.CREATED)
    public ProductResponse create(@Valid @RequestBody ProductRequest request) {
        return productService.create(request);
    }

    /** POST /products/{id}/movements: record IN, OUT or ADJUST (201). */
    @PostMapping("/products/{id}/movements")
    @ResponseStatus(HttpStatus.CREATED)
    public MovementResponse addMovement(@PathVariable Long id, @Valid @RequestBody MovementRequest request) {
        return productService.addMovement(id, request);
    }
}