package com.warehouse.inventory_api.service;

import com.warehouse.inventory_api.dto.CategoryResponse;
import com.warehouse.inventory_api.repository.CategoryRepository;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataAccessException;
import org.springframework.stereotype.Service;

/** Reads categories for the filter dropdown. */
@Service
public class CategoryService {

    private static final Logger log = LoggerFactory.getLogger(CategoryService.class);

    private final CategoryRepository categoryRepository;

    public CategoryService(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    // Get all categories (used by the CategoryFilter dropdown)
    public List<CategoryResponse> findAll() {
        try {
            // Convert each category entity to a response DTO
            List<CategoryResponse> categories = categoryRepository.findAll().stream()
                    .map(c -> new CategoryResponse(c.getId(), c.getName()))
                    .toList();

            log.info("Loaded {} categories", categories.size());
            return categories;
        } catch (DataAccessException e) {
            // Database problem: unexpected, so log the full stack trace and rethrow (handler returns 500)
            log.error("Database error while loading categories", e);
            throw e;
        }
    }
}