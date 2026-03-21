# Customer Class - Troubleshooting & Setup Guide

## ❌ Common Errors & Solutions

### Error 1: "Cannot resolve symbol 'Customer'"

**Cause:** CustomerRepository is trying to use Customer class that doesn't exist

**Solution:**

1. **Verify Customer.java exists:**
   ```
   src/main/java/com/furnicommerce/entity/Customer.java
   ```

2. **Add Customer.java** - Use the provided `Customer.java` file and place in:
   ```
   src/main/java/com/furnicommerce/entity/
   ```

3. **Rebuild project:**
   ```bash
   mvn clean install
   ```

---

### Error 2: "Table 'customers' doesn't exist"

**Cause:** Database table not created

**Solution:**

1. **Run SQL schema:**
   ```bash
   mysql -u root -p furnicommerce < customer_schema_update.sql
   ```

2. **Or via MySQL CLI:**
   ```sql
   CREATE TABLE customers (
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
       INDEX idx_google_id (google_id)
   );
   ```

3. **Verify table exists:**
   ```sql
   SHOW TABLES;
   DESC customers;
   ```

---

### Error 3: "Column 'firstName' doesn't exist in table"

**Cause:** Database column naming mismatch (Java camelCase vs SQL snake_case)

**Solution:**

The Customer entity uses `@Column(name = "first_name")` annotation, which maps:
- Java: `firstName`
- Database: `first_name`

Ensure database has correct column names:
```sql
ALTER TABLE customers 
RENAME COLUMN firstName TO first_name;

ALTER TABLE customers 
RENAME COLUMN lastName TO last_name;
```

---

### Error 4: "Duplicate unique constraint 'email'"

**Cause:** Customer with this email already exists in database

**Solution:**

1. **Check existing data:**
   ```sql
   SELECT * FROM customers WHERE email = 'user@gmail.com';
   ```

2. **Either:**
   - Use different email
   - Or delete and create new customer:
   ```sql
   DELETE FROM customers WHERE email = 'user@gmail.com';
   ```

---

### Error 5: "Access denied for user 'root'@'localhost'"

**Cause:** Database credentials incorrect

**Solution:**

1. **Check database connection:**
   ```bash
   mysql -u root -p
   ```

2. **Update application.properties:**
   ```properties
   spring.datasource.username=root
   spring.datasource.password=your_actual_password
   ```

3. **Verify MySQL is running:**
   ```bash
   # Windows
   net start MySQL80
   
   # Linux
   sudo systemctl start mysql
   
   # Mac
   brew services start mysql
   ```

---

## ✅ Customer Entity - Complete Setup

### Files You Need

1. **Customer.java** (Entity)
   - Location: `src/main/java/com/furnicommerce/entity/Customer.java`
   - Contains: id, firstName, lastName, email, password, phone, role, googleId, etc.

2. **CustomerRepository.java** (Data Access)
   - Location: `src/main/java/com/furnicommerce/repository/CustomerRepository.java`
   - Methods: findByEmail(), findByPhone(), findByGoogleId(), exists checks

3. **Database Schema**
   - Run: `customer_schema_update.sql`
   - Creates: customers table with proper columns and indexes

### Step-by-Step Setup

#### Step 1: Add Customer.java

Copy the provided `Customer.java` to:
```
furnicommerce-businesslogic/
└── src/main/java/com/furnicommerce/entity/Customer.java
```

**Contains these fields:**
```java
private Long id;                    // Primary key
private String firstName;           // First name
private String lastName;            // Last name
private String email;               // Email (unique)
private String password;            // Password (for email login)
private String phone;               // Phone (unique)
private String role;                // Role: CUSTOMER, SUPPLIER, DELIVERY_BOY, ADMIN
private Date createdAt;             // Account creation timestamp
private Date updatedAt;             // Last update timestamp
private Boolean isActive;           // Account active status
private String googleId;            // Google OAuth ID
private Date lastLogin;             // Last login timestamp
```

#### Step 2: Add CustomerRepository.java

Copy to:
```
furnicommerce-businesslogic/
└── src/main/java/com/furnicommerce/repository/CustomerRepository.java
```

**Provides these methods:**
- `findByEmail(String email)` - Find by email
- `findByPhone(String phone)` - Find by phone
- `findByGoogleId(String googleId)` - Find by Google ID
- `existsByEmail(String email)` - Check email exists
- `existsByPhone(String phone)` - Check phone exists

#### Step 3: Run Database Schema

```bash
# Option 1: Command line
mysql -u root -p furnicommerce < customer_schema_update.sql

# Option 2: MySQL Workbench
# Open MySQL Workbench
# File → Open SQL Script → Select customer_schema_update.sql
# Execute

# Option 3: Manual SQL
# Connect to MySQL
mysql -u root -p
# Select database
USE furnicommerce;
# Paste SQL from customer_schema_update.sql and run
```

#### Step 4: Verify Database

```sql
-- Check table exists
SHOW TABLES;

-- Check columns
DESC customers;

-- Should output:
/*
+--------------+--------------+------+-----+---------+----------------+
| Field        | Type         | Null | Key | Default | Extra          |
+--------------+--------------+------+-----+---------+----------------+
| id           | bigint       | NO   | PRI | NULL    | auto_increment |
| first_name   | varchar(100) | NO   |     | NULL    |                |
| last_name    | varchar(100) | YES  |     | NULL    |                |
| email        | varchar(255) | YES  | UNI | NULL    |                |
| password     | varchar(255) | YES  |     | NULL    |                |
| phone        | varchar(15)  | YES  | UNI | NULL    |                |
| role         | varchar(50)  | NO   |     | CUSTOMER|                |
| is_active    | tinyint(1)   | YES  |     | 1       |                |
| google_id    | varchar(255) | YES  | UNI | NULL    |                |
| created_at   | timestamp    | NO   |     | NOW()   |                |
| updated_at   | timestamp    | NO   |     | NOW()   |                |
| last_login   | timestamp    | YES  |     | NULL    |                |
+--------------+--------------+------+-----+---------+----------------+
*/
```

#### Step 5: Update application.properties

```properties
# Database Configuration
spring.datasource.url=jdbc:mysql://localhost:3306/furnicommerce?useSSL=false&serverTimezone=UTC
spring.datasource.username=root
spring.datasource.password=your_password
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver

# JPA/Hibernate
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=false
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.MySQL8Dialect
```

#### Step 6: Build & Run

```bash
# Clean and install
mvn clean install

# Run application
mvn spring-boot:run

# Check logs for:
# "Started FurnicommerceApplication in X.XXX seconds"
```

---

## 🧪 Testing Customer Class

### Test 1: Create Customer via Google OAuth

```bash
curl -X POST http://localhost:8080/customers/oauth/google \
  -H "Content-Type: application/json" \
  -d '{
    "token": "valid_google_token",
    "email": "john@gmail.com",
    "name": "John Doe"
  }'
```

**Expected:** Customer created in database

```sql
SELECT * FROM customers WHERE email = 'john@gmail.com';
-- Should show: John, Doe, john@gmail.com, CUSTOMER role
```

### Test 2: Create Customer via OTP

```bash
curl -X POST http://localhost:8080/customers/otp/send \
  -H "Content-Type: application/json" \
  -d '{"phone": "+919876543210"}'

# Get OTP from SMS or database:
SELECT * FROM otp WHERE phone = '+919876543210';

# Verify OTP
curl -X POST http://localhost:8080/customers/otp/verify \
  -H "Content-Type: application/json" \
  -d '{
    "phone": "+919876543210",
    "otp": "123456"
  }'
```

**Expected:** New customer created with phone number

```sql
SELECT * FROM customers WHERE phone = '+919876543210';
```

### Test 3: Test CustomerRepository Methods

In your service test:

```java
// Test findByEmail
Optional<Customer> customer = customerRepository.findByEmail("john@gmail.com");
assertThat(customer).isPresent();

// Test findByPhone
Optional<Customer> phoneCustomer = customerRepository.findByPhone("+919876543210");
assertThat(phoneCustomer).isPresent();

// Test existsByEmail
boolean exists = customerRepository.existsByEmail("john@gmail.com");
assertThat(exists).isTrue();
```

---

## 📊 Customer Entity Relationships

### OAuth Flow
```
Frontend (Google Token)
    ↓
GoogleOAuthController.handleGoogleOAuth()
    ↓
GoogleOAuthService.handleGoogleOAuthLogin()
    ↓
CustomerRepository.findByEmail() / save()
    ↓
Database: customers table
```

### OTP Flow
```
Frontend (Phone Number)
    ↓
OTPController.sendOTP()
    ↓
OTPService.sendOTP()
    ↓
Database: otp table
    ↓
Twilio: Send SMS
    
Frontend (Phone + OTP)
    ↓
OTPController.verifyOTP()
    ↓
OTPService.verifyOTP()
    ↓
CustomerRepository.findByPhone() / save()
    ↓
Database: customers table
```

---

## 🔍 Debugging Tips

### Enable SQL Logging

In `application.properties`:
```properties
spring.jpa.show-sql=true
logging.level.org.hibernate.SQL=DEBUG
logging.level.org.hibernate.type.descriptor.sql.BasicBinder=TRACE
```

Then you'll see SQL in console:
```
Hibernate: insert into customers (created_at,email,first_name,is_active,last_name,phone,role,updated_at,google_id) 
values (?,?,?,?,?,?,?,?,?)
```

### Check Database Connection

```bash
# Test MySQL connection
mysql -u root -p -h localhost -e "SELECT 1;"

# Should output: | 1 |
```

### View Customer Data

```sql
-- See all customers
SELECT id, first_name, last_name, email, phone, role FROM customers;

-- See specific customer
SELECT * FROM customers WHERE email = 'user@gmail.com';

-- Count customers
SELECT COUNT(*) FROM customers;
```

### Check OTP Records

```sql
-- View active OTPs
SELECT phone, is_verified, attempts, expires_at FROM otp 
WHERE expires_at > NOW() AND is_verified = FALSE;

-- View expired OTPs
SELECT phone, expires_at FROM otp 
WHERE expires_at < NOW();
```

---

## 🚨 Common Mistakes

### ❌ Wrong Column Names
```java
// WRONG - Java uses @Column annotation, but database must have snake_case
@Column
private String firstName;  // Database has "firstname" but should be "first_name"
```

### ✅ Correct
```java
@Column(name = "first_name")
private String firstName;  // Maps to database "first_name" column
```

### ❌ Missing Unique Constraints
```sql
-- WRONG - Can't insert duplicate emails
INSERT INTO customers (first_name, email, role) VALUES ('John', 'john@gmail.com', 'CUSTOMER');
INSERT INTO customers (first_name, email, role) VALUES ('John2', 'john@gmail.com', 'CUSTOMER');
-- Error: Duplicate entry for key email
```

### ✅ Correct
```sql
-- Use UNIQUE constraint in table and handle in application:
ALTER TABLE customers ADD UNIQUE(email);

// In application:
if (customerRepository.existsByEmail(email)) {
    // Email already exists, return existing customer or error
}
```

---

## 📞 Still Getting Errors?

1. **Check logs:** Look for stack traces in console output
2. **Verify files:** Ensure Customer.java and CustomerRepository.java exist
3. **Run schema:** Make sure SQL script was executed
4. **Rebuild:** `mvn clean install`
5. **Restart:** Restart Spring Boot application
6. **Test DB:** Run `mysql -u root -p furnicommerce -e "DESC customers;"`

Share the exact error message if you still have issues!

Last Updated: November 16, 2025
