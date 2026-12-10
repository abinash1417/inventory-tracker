SELECT c.name AS category, p.name AS product, p.sku
FROM product p
JOIN category c ON c.id = p.category_id
ORDER BY c.name, p.name;

-- Query 2: current stock per product
SELECT p.id, p.name, p.sku,
       COALESCE(SUM(m.quantity_change), 0) AS current_stock
FROM product p
LEFT JOIN stock_movement m ON m.product_id = p.id
GROUP BY p.id, p.name, p.sku
ORDER BY p.id;

-- Query 3: one product's movement history, newest first
SELECT id, type, quantity_change, created_at
FROM stock_movement
WHERE product_id = 1
ORDER BY created_at DESC;

--Query 4: low-stock products (stock strictly below reorder level)
SELECT p.id, p.name, p.reorder_level,
       COALESCE(SUM(m.quantity_change), 0) AS current_stock
FROM product p
LEFT JOIN stock_movement m ON m.product_id = p.id
GROUP BY p.id, p.name, p.reorder_level
HAVING COALESCE(SUM(m.quantity_change), 0) < p.reorder_level
ORDER BY p.name;

-- Query 5: movement totals per type
SELECT type, COUNT(*) AS movements, SUM(quantity_change) AS total_change
FROM stock_movement
GROUP BY type
ORDER BY type;