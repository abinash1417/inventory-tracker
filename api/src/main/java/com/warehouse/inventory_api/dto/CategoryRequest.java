package com.warehouse.inventory_api.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** Input for POST and PUT /categories. */
public class CategoryRequest {

    @NotBlank(message = "name is required")
    @Size(max = 100, message = "name must be 100 characters or less")
    private String name;

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
}
