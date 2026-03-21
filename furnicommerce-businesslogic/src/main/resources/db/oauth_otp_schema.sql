-- MySQL Database Schema for OAuth and OTP
-- Run this SQL script in your MySQL database

-- OTP Table for storing OTP codes
CREATE TABLE IF NOT EXISTS otp (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    phone VARCHAR(15) NOT NULL UNIQUE,
    otp_code VARCHAR(6) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP NOT NULL,
    attempts INT DEFAULT 0,
    max_attempts INT DEFAULT 5,
    is_verified BOOLEAN DEFAULT FALSE,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_phone (phone),
    INDEX idx_expires_at (expires_at)
);

-- Google OAuth Login Log Table (optional, for audit trail)
CREATE TABLE IF NOT EXISTS google_oauth_log (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    google_id VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    name VARCHAR(255),
    user_id BIGINT,
    login_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ip_address VARCHAR(45),
    INDEX idx_email (email),
    INDEX idx_user_id (user_id)
);

-- OTP Login Log Table (optional, for audit trail)
CREATE TABLE IF NOT EXISTS otp_login_log (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    phone VARCHAR(15) NOT NULL,
    user_id BIGINT,
    otp_code VARCHAR(6),
    is_success BOOLEAN DEFAULT FALSE,
    login_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ip_address VARCHAR(45),
    INDEX idx_phone (phone),
    INDEX idx_user_id (user_id)
);
