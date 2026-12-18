package com.warehouse.inventory_api.dto;

/** Category sent to the client. productCount lets the UI explain why a category cannot be deleted. */
public class CategoryResponse {

    private Long id;
    private String name;
    private long productCount;

    public CategoryResponse(Long id, String name, long productCount) {
        this.id = id;
        this.name = name;
        this.productCount = productCount;
    }

    public Long getId() { return id; }
    public String getName() { return name; }
    public long getProductCount() { return productCount; }
}
