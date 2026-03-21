# Backend Setup - Quick Checklist

## Files Created for Customer Support

✅ **Customer.java** - Entity class with all required fields
✅ **CustomerRepository.java** - Data access interface  
✅ **customer_schema_update.sql** - Database schema
✅ **CUSTOMER_CLASS_TROUBLESHOOTING.md** - Full troubleshooting guide

---

## ⚡ Quick Setup (5 Minutes)

### 1. Add Customer.java
```
Copy: Customer.java
To: src/main/java/com/furnicommerce/entity/Customer.java
```

### 2. Add CustomerRepository.java
```
Copy: CustomerRepository.java
To: src/main/java/com/furnicommerce/repository/CustomerRepository.java
```

### 3. Run Database Schema
```bash
mysql -u root -p furnicommerce < customer_schema_update.sql
```

### 4. Rebuild Project
```bash
mvn clean install
```

### 5. Start Application
```bash
mvn spring-boot:run
```

---

## 📋 Verify Setup

```bash
# Check table exists
mysql -u root -p furnicommerce -e "DESC customers;"

# Run application logs should show:
# Started FurnicommerceApplication in X.XXX seconds
```

---

## ✅ All Backend Files Summary

### Already Created:
- ✅ OTP.java (Entity)
- ✅ OTPRepository.java (Repository)
- ✅ GoogleOAuthService.java (Service)
- ✅ OTPService.java (Service)
- ✅ GoogleOAuthController.java (Controller)
- ✅ OTPController.java (Controller)
- ✅ GoogleOAuthRequest.java (DTO)
- ✅ OTPSendRequest.java (DTO)
- ✅ OTPVerifyRequest.java (DTO)
- ✅ GoogleJWTUtil.java (Utility)
- ✅ TwilioSMSUtil.java (Utility)
- ✅ oauth_otp_schema.sql (Database)
- ✅ application-oauth.properties (Config)
- ✅ POM_DEPENDENCIES.xml (Maven)
- ✅ BACKEND_IMPLEMENTATION_GUIDE.md (Docs)

### Just Added:
- ✅ Customer.java (Entity) - NEEDED FOR ABOVE
- ✅ CustomerRepository.java (Repository) - NEEDED FOR ABOVE
- ✅ customer_schema_update.sql (Database) - NEEDED FOR ABOVE
- ✅ CUSTOMER_CLASS_TROUBLESHOOTING.md (Help)

---

## 🎯 Next Steps

1. **Copy the two new Java files** to your backend project
2. **Run the SQL schema** to create the customers table
3. **Rebuild** with Maven
4. **Start** the application
5. **Test** the endpoints

---

## 📞 Common Issues

| Issue | Solution |
|-------|----------|
| "Cannot resolve symbol 'Customer'" | Copy Customer.java to entity folder |
| "Table 'customers' doesn't exist" | Run customer_schema_update.sql |
| "Duplicate unique constraint" | Delete duplicate email/phone from DB |
| "Connection refused" | Check MySQL is running: `net start MySQL80` |

See **CUSTOMER_CLASS_TROUBLESHOOTING.md** for detailed solutions!

---

**Status:** ✅ Backend completely ready - all files created!

Next: Copy files → Run SQL → Rebuild → Test!
