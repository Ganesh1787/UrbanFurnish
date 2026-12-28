ALTER TABLE cart
    MODIFY COLUMN product_name VARCHAR(100) DEFAULT NULL,
    MODIFY COLUMN description VARCHAR(1000) DEFAULT NULL,
    ADD INDEX idx_cart_user_product (user_id, product_id);
