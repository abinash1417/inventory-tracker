package com.warehouse.inventory_api.dto;

import java.time.LocalDateTime;

/** One line of the movement history sent to the client. quantityChange is negative for OUT. */

public class MovementResponse {

    private Long id;
    private String type;
    private int quantityChange;
    private LocalDateTime createdAt;

    public MovementResponse(Long id, String type, int quantityChange, LocalDateTime createdAt) {
        this.id = id;
        this.type = type;
        this.quantityChange = quantityChange;
        this.createdAt = createdAt;
    }

    public Long getId() { return id; }
    public String getType() { return type; }
    public int getQuantityChange() { return quantityChange; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}