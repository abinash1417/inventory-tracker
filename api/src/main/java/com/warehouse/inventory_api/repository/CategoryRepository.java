package com.warehouse.inventory_api.repository;

import com.warehouse.inventory_api.entity.Category;
import org.springframework.data.jpa.repository.JpaRepository;

/** Reads categories. Spring generates the implementation. */
public interface CategoryRepository extends JpaRepository<Category, Long> { }