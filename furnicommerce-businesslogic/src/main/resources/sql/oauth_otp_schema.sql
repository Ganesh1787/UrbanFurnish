-- oauth_otp_schema.sql
CREATE TABLE IF NOT EXISTS otp_codes (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  phone VARCHAR(50) UNIQUE,
  otp_code VARCHAR(10),
  created_at DATETIME,
  expires_at DATETIME,
  attempts INT DEFAULT 0,
  verified BOOLEAN DEFAULT FALSE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS google_oauth_log (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  google_id VARCHAR(255),
  email VARCHAR(255),
  created_at DATETIME
) ENGINE=InnoDB;
