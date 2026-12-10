package com.warehouse.inventory_api.repository;

import com.warehouse.inventory_api.entity.StockMovement;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StockMovementRepository extends JpaRepository<StockMovement, Long> {

    List<StockMovement> findByProductId(Long productId);
    List<StockMovement> findByProductIdOrderByCreatedAtDesc(Long productId);
}