package com.warehouse.inventory_api.service;

import com.warehouse.inventory_api.dto.CategoryResponse;
import com.warehouse.inventory_api.repository.CategoryRepository;
import java.util.List;
import org.springframework.stereotype.Service;

/** Reads categories for the filter dropdown. */
@Service
public class CategoryService {

    private final CategoryRepository categoryRepository;

    public CategoryService(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    public List<CategoryResponse> findAll() {
        return categoryRepository.findAll().stream()
                .map(c -> new CategoryResponse(c.getId(), c.getName()))
                .toList();
    }
}