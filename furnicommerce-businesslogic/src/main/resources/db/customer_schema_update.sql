-- MySQL Database Schema Update for Customer Table
-- Add new columns for OAuth and OTP support

-- Step 1: Add new columns to existing customers table (if not already present)
ALTER TABLE customers ADD COLUMN IF NOT EXISTS google_id VARCHAR(255) UNIQUE;
ALTER TABLE customers ADD COLUMN IF NOT EXISTS last_login TIMESTAMP NULL;
ALTER TABLE customers ADD COLUMN IF NOT EXISTS phone VARCHAR(15) UNIQUE;

-- Step 2: Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_email ON customers(email);
CREATE INDEX IF NOT EXISTS idx_phone ON customers(phone);
CREATE INDEX IF NOT EXISTS idx_google_id ON customers(google_id);

-- Step 3: Full Customer Table Schema (if creating from scratch)
CREATE TABLE IF NOT EXISTS customers (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100),
    email VARCHAR(255) UNIQUE,
    password VARCHAR(255),
    phone VARCHAR(15) UNIQUE,
    role VARCHAR(50) NOT NULL DEFAULT 'CUSTOMER',
    is_active BOOLEAN DEFAULT TRUE,
    google_id VARCHAR(255) UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    last_login TIMESTAMP NULL,
    
    INDEX idx_email (email),
    INDEX idx_phone (phone),
    INDEX idx_google_id (google_id),
    INDEX idx_role (role)
);

-- Step 4: Sample data for testing (optional)
-- INSERT INTO customers (first_name, last_name, email, role) 
-- VALUES ('Test', 'User', 'test@example.com', 'CUSTOMER');
