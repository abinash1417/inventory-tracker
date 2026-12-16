package com.warehouse.inventory_api.repository;

import com.warehouse.inventory_api.entity.StockMovement;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StockMovementRepository extends JpaRepository<StockMovement, Long> {

    /** All movements of a product (summed to get current stock). */
    List<StockMovement> findByProductId(Long productId);

    /** Movement history of a product, newest first. */
    List<StockMovement> findByProductIdOrderByCreatedAtDesc(Long productId);
}