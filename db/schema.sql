DROP TABLE IF EXISTS stock_movement;
DROP TABLE IF EXISTS product;
DROP TABLE IF EXISTS category;

CREATE TABLE category (
    id   BIGINT       NOT NULL AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uq_category_name (name)
);

CREATE TABLE product (
    id            BIGINT       NOT NULL AUTO_INCREMENT,
    name          VARCHAR(150) NOT NULL,
    sku           VARCHAR(50)  NOT NULL,
    category_id   BIGINT       NOT NULL,
    reorder_level INT          NOT NULL DEFAULT 0,
    PRIMARY KEY (id),
    UNIQUE KEY uq_product_sku (sku),
    CONSTRAINT fk_product_category
        FOREIGN KEY (category_id) REFERENCES category (id),
    CONSTRAINT chk_product_reorder CHECK (reorder_level >= 0)
);

CREATE TABLE stock_movement (
    id              BIGINT      NOT NULL AUTO_INCREMENT,
    product_id      BIGINT      NOT NULL,
    quantity_change INT         NOT NULL,
    type            ENUM('IN','OUT','ADJUST') NOT NULL,
    created_at      TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    CONSTRAINT fk_movement_product
        FOREIGN KEY (product_id) REFERENCES product (id),
    CONSTRAINT chk_movement_nonzero CHECK (quantity_change <> 0),
    INDEX idx_movement_product_time (product_id, created_at)
);