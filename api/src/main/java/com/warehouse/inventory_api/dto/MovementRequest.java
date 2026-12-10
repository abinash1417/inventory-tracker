package com.warehouse.inventory_api.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

/** Input for POST /products/{id}/movements. The user always sends a normal number. */
public class MovementRequest {

    @NotBlank(message = "type is required")
    private String type;

    @NotNull(message = "quantity is required")
    private Integer quantity;

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    public Integer getQuantity() { return quantity; }
    public void setQuantity(Integer quantity) { this.quantity = quantity; }
}