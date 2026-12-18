package com.warehouse.inventory_api.repository;

import com.warehouse.inventory_api.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductRepository extends JpaRepository<Product, Long> {

    /** True if a product with this SKU already exists (used for the 409 check). */
    boolean existsBySku(String sku);

    /** Same check on update, ignoring the product being edited. */
    boolean existsBySkuAndIdNot(String sku, Long id);

    /** Products in a category (a category with products cannot be deleted). */
    long countByCategoryId(Long categoryId);
}
