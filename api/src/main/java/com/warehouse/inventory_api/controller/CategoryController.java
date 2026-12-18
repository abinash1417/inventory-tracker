package com.warehouse.inventory_api.controller;

import com.warehouse.inventory_api.dto.CategoryRequest;
import com.warehouse.inventory_api.dto.CategoryResponse;
import com.warehouse.inventory_api.service.CategoryService;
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
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** HTTP layer for categories. The rules live in CategoryService. */
@RestController
public class CategoryController {

    private static final Logger log = LoggerFactory.getLogger(CategoryController.class);

    private final CategoryService categoryService;

    public CategoryController(CategoryService categoryService) {
        this.categoryService = categoryService;
    }

    /** GET /categories: all categories with their product counts. */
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

    /** POST /categories: create a category (201). */
    @PostMapping("/categories")
    @ResponseStatus(HttpStatus.CREATED)
    public CategoryResponse create(@Valid @RequestBody CategoryRequest request) {
        try {
            log.info("POST /categories name={}", request.getName());
            return categoryService.create(request);
        } catch (RuntimeException e) {
            log.error("POST /categories failed: {}", e.getMessage());
            throw e;
        }
    }

    /** PUT /categories/{id}: rename a category. */
    @PutMapping("/categories/{id}")
    public CategoryResponse update(@PathVariable Long id, @Valid @RequestBody CategoryRequest request) {
        try {
            log.info("PUT /categories/{} name={}", id, request.getName());
            return categoryService.update(id, request);
        } catch (RuntimeException e) {
            log.error("PUT /categories/{} failed: {}", id, e.getMessage());
            throw e;
        }
    }

    /** DELETE /categories/{id}: delete a category that has no products (204). */
    @DeleteMapping("/categories/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        try {
            log.info("DELETE /categories/{}", id);
            categoryService.delete(id);
        } catch (RuntimeException e) {
            log.error("DELETE /categories/{} failed: {}", id, e.getMessage());
            throw e;
        }
    }
}
