# Spring Boot Backend - OAuth & OTP Implementation Guide

## 📋 Quick Summary

This implementation provides three REST endpoints for the Furnicommerce backend:

1. **POST /customers/oauth/google** - Google OAuth login
2. **POST /customers/otp/send** - Send OTP to phone
3. **POST /customers/otp/verify** - Verify OTP and login

---

## ✅ Prerequisites

- Java 11 or higher
- Spring Boot 2.7.x or higher
- MySQL 5.7 or higher
- Twilio account (for SMS)
- Google OAuth credentials

---

## 🚀 Installation Steps

### Step 1: Add Dependencies to pom.xml

Copy all dependencies from `POM_DEPENDENCIES.xml` to your `<dependencies>` section in `pom.xml`:

```xml
<!-- In your pom.xml -->
<dependencies>
    <!-- Existing dependencies -->
    
    <!-- Add from POM_DEPENDENCIES.xml -->
    <dependency>
        <groupId>io.jsonwebtoken</groupId>
        <artifactId>jjwt</artifactId>
        <version>0.11.5</version>
    </dependency>
    
    <dependency>
        <groupId>org.json</groupId>
        <artifactId>json</artifactId>
        <version>20230227</version>
    </dependency>
    
    <dependency>
        <groupId>com.twilio.sdk</groupId>
        <artifactId>twilio</artifactId>
        <version>9.0.1</version>
    </dependency>
    
    <!-- ... other dependencies ... -->
</dependencies>
```

Then run:
```bash
mvn clean install
```

### Step 2: Create Database Tables

Run the SQL script in your MySQL database:

```bash
# Option 1: Direct SQL execution
mysql -u root -p furnicommerce < oauth_otp_schema.sql

# Option 2: Via MySQL Workbench or CLI
# Copy content from oauth_otp_schema.sql and run in query window
```

Tables created:
- `otp` - Stores OTP codes
- `google_oauth_log` - Google login audit trail (optional)
- `otp_login_log` - OTP login audit trail (optional)

### Step 3: Copy Java Files

Copy all Java files to your project:

```
src/main/java/com/furnicommerce/
├── entity/
│   └── OTP.java
├── repository/
│   └── OTPRepository.java
├── service/
│   ├── GoogleOAuthService.java
│   └── OTPService.java
├── controller/
│   ├── GoogleOAuthController.java
│   └── OTPController.java
├── dto/
│   ├── GoogleOAuthRequest.java
│   ├── OTPSendRequest.java
│   └── OTPVerifyRequest.java
└── util/
    ├── GoogleJWTUtil.java
    └── TwilioSMSUtil.java
```

### Step 4: Configure application.properties

Add to your `application.properties` or `application.yml`:

```properties
# Twilio SMS Configuration
twilio.account-sid=your_twilio_account_sid
twilio.auth-token=your_twilio_auth_token
twilio.phone-number=+1234567890  # Your Twilio phone number

# Google OAuth
google.oauth.client-id=your_google_client_id

# OTP Settings
otp.expiry-minutes=10
otp.max-attempts=5

# Database
spring.datasource.url=jdbc:mysql://localhost:3306/furnicommerce?useSSL=false&serverTimezone=UTC
spring.datasource.username=root
spring.datasource.password=your_password

# JPA
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=false
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.MySQL8Dialect
```

### Step 5: Environment Variables (.env)

Create a `.env` file in project root:

```bash
# Twilio
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_auth_token_here
TWILIO_PHONE_NUMBER=+1234567890

# Google
GOOGLE_OAUTH_CLIENT_ID=your_client_id.apps.googleusercontent.com

# Database
DB_USERNAME=root
DB_PASSWORD=your_password
DB_HOST=localhost
DB_PORT=3306
DB_NAME=furnicommerce
```

### Step 6: Start Application

```bash
# Maven
mvn spring-boot:run

# Or if application has main class
java -jar furnicommerce-businesslogic-1.0.jar
```

Check logs for:
```
... Started FurnicommerceApplication in X.XXX seconds ...
```

---

## 🧪 Testing Endpoints

### Test 1: Google OAuth Login

```bash
curl -X POST http://localhost:8080/customers/oauth/google \
  -H "Content-Type: application/json" \
  -d '{
    "token": "eyJhbGciOiJSUzI1NiIs...",
    "email": "user@gmail.com",
    "name": "John Doe"
  }'
```

**Expected Response (200):**
```json
{
  "result": {
    "id": 123,
    "firstName": "John",
    "lastName": "Doe",
    "email": "user@gmail.com",
    "phone": null,
    "role": "CUSTOMER"
  },
  "message": "Login successful"
}
```

### Test 2: Send OTP

```bash
curl -X POST http://localhost:8080/customers/otp/send \
  -H "Content-Type: application/json" \
  -d '{
    "phone": "+919876543210"
  }'
```

**Expected Response (200):**
```json
{
  "result": true,
  "message": "OTP sent successfully"
}
```

### Test 3: Verify OTP

```bash
curl -X POST http://localhost:8080/customers/otp/verify \
  -H "Content-Type: application/json" \
  -d '{
    "phone": "+919876543210",
    "otp": "123456"
  }'
```

**Expected Response (200):**
```json
{
  "result": {
    "id": 124,
    "firstName": "Customer",
    "lastName": "",
    "email": null,
    "phone": "+919876543210",
    "role": "CUSTOMER"
  },
  "message": "OTP verification successful"
}
```

### Health Checks

```bash
# Google OAuth Service Health
curl http://localhost:8080/customers/oauth/health

# OTP Service Health
curl http://localhost:8080/customers/otp/health
```

---

## 🔧 Setup Guides

### Twilio Configuration

1. **Sign up at** https://www.twilio.com
2. **Get Account SID and Auth Token** from dashboard
3. **Buy a phone number** (e.g., +1-XXX-XXX-XXXX)
4. **Add to configuration:**
   ```properties
   twilio.account-sid=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
   twilio.auth-token=your_auth_token
   twilio.phone-number=+1-XXX-XXX-XXXX
   ```

### Google OAuth Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create Project → "FurniCommerce Backend"
3. Enable Google+ API
4. Create OAuth 2.0 Web Application credentials
5. Add authorized origins:
   - `http://localhost:8080`
   - `http://yourdomain.com`
6. Copy Client ID to configuration

---

## 📊 Database Schema

### OTP Table
```sql
CREATE TABLE otp (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    phone VARCHAR(15) NOT NULL UNIQUE,
    otp_code VARCHAR(6) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP NOT NULL,
    attempts INT DEFAULT 0,
    max_attempts INT DEFAULT 5,
    is_verified BOOLEAN DEFAULT FALSE,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## 🔐 Security Best Practices

### Implemented
- ✅ OTP expires after 10 minutes
- ✅ Max 5 OTP verification attempts
- ✅ JWT token verification from Google
- ✅ Phone number validation
- ✅ Audit logging for logins
- ✅ CORS enabled for frontend

### Additional Recommendations
- Use HTTPS in production
- Implement rate limiting
- Add API authentication (JWT/OAuth2)
- Encrypt sensitive data in database
- Implement login attempt logging
- Add IP-based security rules

---

## 🐛 Troubleshooting

### Issue: "No such table: otp"

**Solution:** Run the SQL schema script
```bash
mysql -u root -p furnicommerce < oauth_otp_schema.sql
```

### Issue: Twilio SMS not sending

**Checklist:**
1. ✓ Is Twilio account active?
2. ✓ Are credentials correct?
3. ✓ Is phone number in correct format (+CC...)?
4. ✓ Check Twilio logs for errors
5. ✓ Test via Twilio Console first

### Issue: Google token verification fails

**Checklist:**
1. ✓ Is token valid and not expired?
2. ✓ Is token from correct Google project?
3. ✓ Check frontend is sending token correctly
4. ✓ Verify JWT format

### Issue: CORS errors

**Solution:** Check application.properties
```properties
cors.allowed-origins=http://localhost:3000
cors.allowed-methods=GET,POST,PUT,DELETE,OPTIONS
```

---

## 📝 File Locations

```
furnicommerce-businesslogic/
├── src/main/java/com/furnicommerce/
│   ├── entity/OTP.java
│   ├── repository/OTPRepository.java
│   ├── service/
│   │   ├── GoogleOAuthService.java
│   │   └── OTPService.java
│   ├── controller/
│   │   ├── GoogleOAuthController.java
│   │   └── OTPController.java
│   ├── dto/
│   │   ├── GoogleOAuthRequest.java
│   │   ├── OTPSendRequest.java
│   │   └── OTPVerifyRequest.java
│   └── util/
│       ├── GoogleJWTUtil.java
│       └── TwilioSMSUtil.java
├── src/main/resources/
│   ├── application-oauth.properties
│   └── db/oauth_otp_schema.sql
└── pom.xml (with added dependencies)
```

---

## ✨ Features Summary

- ✅ Google OAuth login integration
- ✅ Mobile OTP authentication
- ✅ JWT token verification
- ✅ SMS via Twilio
- ✅ Automatic user creation
- ✅ Role-based access
- ✅ Error handling & logging
- ✅ CORS configuration
- ✅ Audit trail logging
- ✅ Input validation

---

## 🚨 Production Deployment Checklist

- [ ] Update all credentials to production values
- [ ] Enable HTTPS only
- [ ] Implement rate limiting
- [ ] Set up log aggregation (ELK, CloudWatch, etc.)
- [ ] Configure SSL certificates
- [ ] Set up database backups
- [ ] Enable audit logging
- [ ] Configure firewall rules
- [ ] Implement DDoS protection
- [ ] Set up monitoring & alerts
- [ ] Document deployment procedure
- [ ] Create runbook for incidents

---

## 📞 Support

For issues or questions, check:
1. Application logs (`target/logs/` or console output)
2. Database connection status
3. Twilio account status
4. Network connectivity
5. Firewall/CORS settings

Last Updated: November 16, 2025
