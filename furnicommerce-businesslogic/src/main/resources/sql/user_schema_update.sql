-- customer_schema_update.sql
CREATE TABLE IF NOT EXISTS users (
  user_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  email VARCHAR(255) UNIQUE,
  password VARCHAR(255),
  phone VARCHAR(50) UNIQUE,
  role VARCHAR(50),
  created_at DATETIME,
  updated_at DATETIME
) ENGINE=InnoDB;
