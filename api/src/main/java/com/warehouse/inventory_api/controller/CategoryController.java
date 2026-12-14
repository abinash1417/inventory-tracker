package com.warehouse.inventory_api.controller;

import com.warehouse.inventory_api.dto.CategoryResponse;
import com.warehouse.inventory_api.service.CategoryService;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/** HTTP layer for categories. */
@RestController
public class CategoryController {

    private static final Logger log = LoggerFactory.getLogger(CategoryController.class);

    private final CategoryService categoryService;

    public CategoryController(CategoryService categoryService) {
        this.categoryService = categoryService;
    }

    /** GET /categories: all categories for the filter dropdown. */
    @GetMapping("/categories")
    public List<CategoryResponse> list() {
        try {
            log.info("GET /categories");
            return categoryService.findAll();
        } catch (RuntimeException e) {
            log.error("GET /categories failed: {}", e.getMessage()); // message only; the service logs the stack trace
            throw e; // rethrow so the handler returns the right status
        }
    }
}