package com.warehouse.inventory_api.repository;

import com.warehouse.inventory_api.entity.Category;
import org.springframework.data.jpa.repository.JpaRepository;

/** Reads and writes categories. Spring generates the implementation. */
public interface CategoryRepository extends JpaRepository<Category, Long> {

    /** True if a category with this name exists (case-insensitive, used for the 409 check on create). */
    boolean existsByNameIgnoreCase(String name);

    /** Same check on update, ignoring the category being renamed. */
    boolean existsByNameIgnoreCaseAndIdNot(String name, Long id);
}
