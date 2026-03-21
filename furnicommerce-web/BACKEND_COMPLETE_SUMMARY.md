# Backend Files Placed in `com.app` Package
only for mindmap
This folder contains the backend stubs and SQL scripts created under the `com.app` package structure so you can integrate them into your existing project.

Files created:

- `src/main/java/com/app/entity/Customer.java`
- `src/main/java/com/app/entity/OTP.java`
- `src/main/java/com/app/dao/CustomerRepository.java`
- `src/main/java/com/app/dao/OTPRepository.java`
- `src/main/java/com/app/service/GoogleOAuthService.java`
- `src/main/java/com/app/service/OTPService.java`
- `src/main/java/com/app/controller/GoogleOAuthController.java`
- `src/main/java/com/app/controller/OTPController.java`
- `src/main/java/com/app/dto/GoogleOAuthRequest.java`
- `src/main/java/com/app/dto/OTPSendRequest.java`
- `src/main/java/com/app/dto/OTPVerifyRequest.java`
- `src/main/java/com/app/util/GoogleJWTUtil.java`
- `src/main/java/com/app/util/TwilioSMSUtil.java`
- `src/main/resources/application-oauth.properties`
- `src/main/resources/sql/customer_schema_update.sql`
- `src/main/resources/sql/oauth_otp_schema.sql`

Notes:
- These are minimal, compile-friendly stubs; wire real verification and Twilio code before production.
- Update `pom.xml` to include Spring Boot starter dependencies (web, data-jpa, mysql) and Twilio if needed.

Quick next steps:
1. Add required dependencies to `pom.xml`.
2. Run the SQL scripts on your `furnicommerce` database.
3. Build and run the Spring Boot app.

