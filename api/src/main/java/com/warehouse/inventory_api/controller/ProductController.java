package com.warehouse.inventory_api.controller;

import com.warehouse.inventory_api.dto.ProductResponse;
import com.warehouse.inventory_api.service.ProductService;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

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
}