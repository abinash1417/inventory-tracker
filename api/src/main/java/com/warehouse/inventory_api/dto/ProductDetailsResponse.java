package com.warehouse.inventory_api.dto;

import java.util.List;

/** Response of GET /products/{id}: the product plus its movement history. */
public class ProductDetailsResponse {

    private ProductResponse product;
    private List<MovementResponse> movements;

    public ProductDetailsResponse(ProductResponse product, List<MovementResponse> movements) {
        this.product = product;
        this.movements = movements;
    }

    public ProductResponse getProduct() { return product; }
    public List<MovementResponse> getMovements() { return movements; }
}