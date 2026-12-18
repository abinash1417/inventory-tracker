package com.warehouse.inventory_api.service;

import com.warehouse.inventory_api.dto.CategoryRequest;
import com.warehouse.inventory_api.dto.CategoryResponse;
import com.warehouse.inventory_api.entity.Category;
import com.warehouse.inventory_api.exception.BadRequestException;
import com.warehouse.inventory_api.exception.ConflictException;
import com.warehouse.inventory_api.exception.NotFoundException;
import com.warehouse.inventory_api.repository.CategoryRepository;
import com.warehouse.inventory_api.repository.ProductRepository;
import java.util.Comparator;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;

/** Business rules for categories. */
@Service
public class CategoryService {

    private static final Logger log = LoggerFactory.getLogger(CategoryService.class);

    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;

    public CategoryService(CategoryRepository categoryRepository, ProductRepository productRepository) {
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
    }

    // Get all categories, sorted by name, each with its product count
    public List<CategoryResponse> findAll() {
        try {
            List<CategoryResponse> categories = categoryRepository.findAll().stream()
                    .sorted(Comparator.comparing(Category::getName, String.CASE_INSENSITIVE_ORDER))
                    .map(this::toResponse)
                    .toList();

            log.info("Loaded {} categories", categories.size());
            return categories;
        } catch (RuntimeException e) {
            logFailure("Load categories", e);
            throw e;
        }
    }

    // Create a category; the name must be unique (409)
    public CategoryResponse create(CategoryRequest request) {
        String name = request.getName().trim();
        try {
            if (categoryRepository.existsByNameIgnoreCase(name))
                throw new ConflictException("Category name already exists");

            Category saved = categoryRepository.save(new Category(name));
            log.info("Category {} created: {}", saved.getId(), name);
            return toResponse(saved);
        } catch (RuntimeException e) {
            logFailure("Create category " + name, e);
            // Two requests saved the same name at once; MySQL's unique key rejected one -> 409
            if (e instanceof DataIntegrityViolationException)
                throw new ConflictException("Category name already exists");
            throw e;
        }
    }

    // Rename a category (404 if missing, 409 if the new name is taken by another category)
    public CategoryResponse update(Long id, CategoryRequest request) {
        String name = request.getName().trim();
        try {
            Category category = getCategory(id);

            if (categoryRepository.existsByNameIgnoreCaseAndIdNot(name, id))
                throw new ConflictException("Category name already exists");

            category.setName(name);
            Category saved = categoryRepository.save(category);
            log.info("Category {} renamed to {}", id, name);
            return toResponse(saved);
        } catch (RuntimeException e) {
            logFailure("Update category " + id, e);
            if (e instanceof DataIntegrityViolationException)
                throw new ConflictException("Category name already exists");
            throw e;
        }
    }

    // Delete a category; blocked (409) while products still use it
    public void delete(Long id) {
        try {
            Category category = getCategory(id);

            long products = productRepository.countByCategoryId(id);
            if (products > 0)
                throw new ConflictException("Category has " + products + " product(s). Move or delete them first");

            categoryRepository.delete(category);
            log.info("Category {} deleted", id);
        } catch (RuntimeException e) {
            logFailure("Delete category " + id, e);
            throw e;
        }
    }

    // Find a category or throw NotFoundException (404)
    private Category getCategory(Long id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Category not found"));
    }

    private CategoryResponse toResponse(Category c) {
        return new CategoryResponse(c.getId(), c.getName(), productRepository.countByCategoryId(c.getId()));
    }

    // Client mistakes are expected (warn); anything else gets a full stack trace (error)
    private void logFailure(String action, RuntimeException e) {
        if (e instanceof NotFoundException || e instanceof BadRequestException || e instanceof ConflictException)
            log.warn("{} rejected: {}", action, e.getMessage());
        else
            log.error("{} failed", action, e);
    }
}
