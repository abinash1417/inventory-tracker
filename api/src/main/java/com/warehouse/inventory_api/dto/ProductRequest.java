package com.warehouse.inventory_api.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** Input for POST and PUT /products. Bean Validation turns a bad field into a 400. */
public class ProductRequest {

    @NotBlank(message = "name is required")
    @Size(max = 150, message = "name must be 150 characters or less")
    private String name;

    @NotBlank(message = "sku is required")
    @Size(max = 50, message = "sku must be 50 characters or less")
    private String sku;

    @NotNull(message = "categoryId is required")
    private Long categoryId;

    @Min(value = 0, message = "reorderLevel must be 0 or more")
    private int reorderLevel;

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getSku() { return sku; }
    public void setSku(String sku) { this.sku = sku; }
    public Long getCategoryId() { return categoryId; }
    public void setCategoryId(Long categoryId) { this.categoryId = categoryId; }
    public int getReorderLevel() { return reorderLevel; }
    public void setReorderLevel(int reorderLevel) { this.reorderLevel = reorderLevel; }
}