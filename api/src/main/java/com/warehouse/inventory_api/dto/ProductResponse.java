package com.warehouse.inventory_api.dto;

/** A product sent to the client. currentStock is calculated from movements, never stored. */
public class ProductResponse {

    private Long id;
    private String name;
    private String sku;
    private Long categoryId;
    private String categoryName;
    private int reorderLevel;
    private int currentStock;

    public ProductResponse(Long id, String name, String sku, Long categoryId,
                           String categoryName, int reorderLevel, int currentStock) {
        this.id = id;
        this.name = name;
        this.sku = sku;
        this.categoryId = categoryId;
        this.categoryName = categoryName;
        this.reorderLevel = reorderLevel;
        this.currentStock = currentStock;
    }

    public Long getId() { return id; }
    public String getName() { return name; }
    public String getSku() { return sku; }
    public Long getCategoryId() { return categoryId; }
    public String getCategoryName() { return categoryName; }
    public int getReorderLevel() { return reorderLevel; }
    public int getCurrentStock() { return currentStock; }
}