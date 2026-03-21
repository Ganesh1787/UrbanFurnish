# OAuth & OTP Authentication System

## 📖 Table of Contents
1. [Overview](#overview)
2. [Architecture](#architecture)
3. [Features](#features)
4. [Installation & Setup](#installation--setup)
5. [API Requirements](#api-requirements)
6. [Frontend Implementation](#frontend-implementation)
7. [Google OAuth Configuration](#google-oauth-configuration)
8. [OTP Mobile Login](#otp-mobile-login)
9. [Error Handling](#error-handling)
10. [Testing Guide](#testing-guide)
11. [Security Considerations](#security-considerations)
12. [Troubleshooting](#troubleshooting)

---

## Overview

The LoginScreen component now supports three authentication methods:

1. **Email & Password** - Traditional credential-based login
2. **Google OAuth** - Single sign-on via Google account
3. **Mobile OTP** - One-Time Password sent via SMS to phone

Each method uses the same user role-based redirect system:
- `CUSTOMER` → `/home`
- `SUPPLIER` → `/supplierhome`
- `DELIVERY_BOY` → `/deliveryboyhome`
- `ADMIN` → `/adminhome`

---

## Architecture

### Component Flow

```
LoginScreen.js
├── Email/Password Tab
│   ├── Form inputs (email, password)
│   ├── Remember me checkbox
│   ├── Forgot password link
│   ├── Submit → authenticateUser()
│   └── Google OAuth button
│
├── Phone OTP Tab
│   ├── Step 1: Enter phone number
│   │   └── Send OTP → handleSendOtp()
│   ├── Step 2: Enter OTP code (6 digits)
│   │   └── Verify → handleVerifyOtp()
│   └── Change phone number button
│
└── Shared Features
    ├── Loading states
    ├── Error/Success messages
    ├── LocalStorage user data
    ├── Cart size update (for CUSTOMER role)
    └── Role-based redirects
```

### State Management

```javascript
state = {
  // User data
  id: '',
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  phone: '',
  role: '',
  
  // UI Control
  loginMode: 'email' | 'otp',  // Current tab
  message: '',                   // Success/error messages
  loading: false,                // API call in progress
  rememberMe: false,             // Remember me checkbox
  
  // OTP specific
  otpPhone: '',                  // Phone entered for OTP
  otpCode: '',                   // OTP code entered by user
  otpSent: false,                // Whether OTP was sent
}
```

---

## Features

### ✅ Email & Password Login
- Email validation
- Password field (hidden input)
- Remember me checkbox (UI ready - backend integration needed)
- Forgot password link
- Error messages for invalid credentials

### ✅ Google OAuth Sign-In
- One-click authentication
- Automatic user data mapping
- JWT token verification
- Creates account if new user (backend dependent)
- Seamless role-based redirect

### ✅ Mobile OTP Login
- Phone number validation (min 10 digits)
- Send OTP via SMS (backend SMS service required)
- 6-digit OTP input
- Verify and login
- Change phone number option
- Resend OTP capability

### ✅ User Experience
- Tab-based interface for switching methods
- Loading indicators during API calls
- Success/error messages
- Responsive design (works on mobile & desktop)
- Cart sync for customer role
- LocalStorage user data persistence

---

## Installation & Setup

### Step 1: Install Dependencies

```bash
cd d:\Project\UrbanFurnish\furnicommerce-web
npm install @react-oauth/google
```

**Already installed packages:**
- `react`: ^17.0.1
- `react-router-dom`: ^5.2.0
- `axios`: ^0.21.1

### Step 2: File Structure

```
src/
├── screens/
│   └── common/
│       ├── LoginScreen.js        ← Main component
│       └── LoginScreen.css       ← Styles
├── services/
│   └── customer/
│       └── ApiCustomerService.js ← API methods
└── components/
    ├── Header.js
    ├── Navigation.js
    └── Footer.js
```

### Step 3: Verify File Updates

The following files have been modified:

1. **LoginScreen.js** - 419 lines
   - Google OAuth integration
   - OTP login handlers
   - Tab-based UI
   - All state management

2. **LoginScreen.css** - Complete styling
   - Card layout
   - Tab buttons
   - Input fields
   - Loading states
   - Responsive design

3. **ApiCustomerService.js** - 3 new methods added
   - `loginWithGoogle(tokenData)`
   - `sendOtpToPhone(phone)`
   - `verifyOtpLogin(otpData)`

---

## API Requirements

### Backend Base URL
```
http://localhost:8080/customers
```

### Endpoint 1: Google OAuth Login

**URL:** `POST /customers/oauth/google`

**Request:**
```json
{
  "token": "eyJhbGciOiJSUzI1NiIs...",
  "email": "user@gmail.com",
  "name": "John Doe"
}
```

**Response (Success - 200):**
```json
{
  "result": {
    "id": 123,
    "firstName": "John",
    "lastName": "Doe",
    "email": "user@gmail.com",
    "phone": "9876543210",
    "role": "CUSTOMER"
  }
}
```

**Response (New User - Create Account):**
```json
{
  "result": {
    "id": 124,
    "firstName": "Jane",
    "lastName": "Smith",
    "email": "jane@gmail.com",
    "phone": null,
    "role": "CUSTOMER"
  }
}
```

**Response (Error - 400/401):**
```json
{
  "result": null,
  "message": "Invalid token or user not found"
}
```

**Backend Implementation Notes:**
- Verify JWT token from Google (check signature)
- Check if email exists in database
- If not exists, create new customer with CUSTOMER role
- If exists, return user data
- Map Google user info to your user model

---

### Endpoint 2: Send OTP to Phone

**URL:** `POST /customers/otp/send`

**Request:**
```json
{
  "phone": "9876543210"
}
```

**Response (Success - 200):**
```json
{
  "result": true,
  "message": "OTP sent successfully",
  "otpId": "OTP_123456"  // Optional: track OTP session
}
```

**Response (Error - 400):**
```json
{
  "result": false,
  "message": "Invalid phone number"
}
```

**Backend Implementation Notes:**
- Validate phone number format
- Generate 6-digit OTP
- Send via SMS service (Twilio, AWS SNS, etc.)
- Store OTP in database with:
  - Phone number
  - OTP code
  - Timestamp (expiry: 10 minutes recommended)
  - Attempt count (limit to 5 attempts)
- Return success status

**SMS Service Integration Options:**
- **Twilio** - Most popular, easy integration
- **AWS SNS** - If using AWS infrastructure
- **Firebase** - If using Firebase backend
- **Nexmo/Vonage** - Alternative provider

---

### Endpoint 3: Verify OTP & Login

**URL:** `POST /customers/otp/verify`

**Request:**
```json
{
  "phone": "9876543210",
  "otp": "123456"
}
```

**Response (Success - 200):**
```json
{
  "result": {
    "id": 123,
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@email.com",
    "phone": "9876543210",
    "role": "CUSTOMER"
  }
}
```

**Response (Invalid OTP - 400):**
```json
{
  "result": null,
  "message": "Invalid or expired OTP"
}
```

**Response (Too Many Attempts - 429):**
```json
{
  "result": null,
  "message": "Too many failed attempts. Please try again later."
}
```

**Backend Implementation Notes:**
- Retrieve OTP for given phone number
- Verify OTP matches (case-sensitive)
- Check OTP expiry time (10 minutes default)
- Check attempt count (lock after 5 failures)
- If valid:
  - Find/create user with phone number
  - Set role to CUSTOMER if new user
  - Return user data
- If invalid:
  - Increment attempt counter
  - Return error message

---

## Frontend Implementation

### LoginScreen.js - Key Methods

#### 1. `authenticateUser(e)`
Handles email/password login

```javascript
authenticateUser = (e) => {
  e.preventDefault();
  let loginRequest = { email: this.state.email, password: this.state.password };
  ApiCustomerService.fetchUserByLoginrequest(loginRequest)
    .then(res => {
      let user = res.data.result;
      if (user) {
        // Save to localStorage
        window.localStorage.setItem("status", true);
        window.localStorage.setItem("user_fname", user.firstName);
        window.localStorage.setItem("user_lname", user.lastName);
        window.localStorage.setItem("user_email", user.email);
        window.localStorage.setItem("user_phone", user.phone);
        window.localStorage.setItem("user_role", user.role);
        window.localStorage.setItem("user_id", user.id);
        
        // Role-based redirect
        if (user.role === 'CUSTOMER') {
          this.updateUserCart();
          this.props.history.push('/home');
        } else if (user.role === 'SUPPLIER') {
          this.props.history.push('/supplierhome');
        } // ... etc
      }
    })
    .catch(err => {
      this.setState({ message: 'Login failed. Please try again.' });
    });
}
```

#### 2. `handleGoogleSuccess(credentialResponse)`
Handles successful Google OAuth

```javascript
handleGoogleSuccess = (credentialResponse) => {
  this.setState({ loading: true });
  const token = credentialResponse.credential;
  
  // Decode JWT token
  const tokenParts = token.split('.');
  const decodedToken = JSON.parse(atob(tokenParts[1]));
  
  // Call backend
  ApiCustomerService.loginWithGoogle({
    token: token,
    email: decodedToken.email,
    name: decodedToken.name,
  })
    .then(res => {
      let user = res.data.result;
      if (user) {
        // Save to localStorage and redirect
        // (same as authenticateUser)
      }
    })
    .catch(err => {
      this.setState({ 
        message: 'Google login failed. Please try again or create an account.',
        loading: false 
      });
    });
}
```

#### 3. `handleSendOtp(e)`
Sends OTP to phone number

```javascript
handleSendOtp = (e) => {
  e.preventDefault();
  const { otpPhone } = this.state;
  
  if (!otpPhone || otpPhone.length < 10) {
    this.setState({ message: 'Please enter a valid phone number' });
    return;
  }

  this.setState({ loading: true });
  ApiCustomerService.sendOtpToPhone(otpPhone)
    .then(res => {
      this.setState({ 
        message: 'OTP sent to your phone number',
        otpSent: true,
        loading: false 
      });
    })
    .catch(err => {
      this.setState({ 
        message: 'Failed to send OTP. Please try again.',
        loading: false 
      });
    });
}
```

#### 4. `handleVerifyOtp(e)`
Verifies OTP and logs in

```javascript
handleVerifyOtp = (e) => {
  e.preventDefault();
  const { otpPhone, otpCode } = this.state;

  if (!otpCode || otpCode.length < 4) {
    this.setState({ message: 'Please enter a valid OTP' });
    return;
  }

  this.setState({ loading: true });
  ApiCustomerService.verifyOtpLogin({ phone: otpPhone, otp: otpCode })
    .then(res => {
      let user = res.data.result;
      if (user) {
        // Save to localStorage and redirect
      }
    })
    .catch(err => {
      this.setState({ 
        message: 'Invalid OTP. Please try again.',
        loading: false 
      });
    });
}
```

### LocalStorage Data Saved

After successful login, the following data is stored:

```javascript
{
  "status": true,                    // Login flag
  "user_id": "123",                  // User ID
  "user_fname": "John",              // First name
  "user_lname": "Doe",               // Last name
  "user_email": "john@gmail.com",    // Email
  "user_phone": "9876543210",        // Phone
  "user_role": "CUSTOMER",           // Role
  "cart_size": "0"                   // Cart items count (for CUSTOMER)
}
```

---

## Google OAuth Configuration

### Step 1: Create Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Click on project dropdown → "New Project"
3. Enter project name: `FurniCommerce`
4. Click "Create"

### Step 2: Enable Google+ API

1. In the left sidebar, click "APIs & Services" → "Library"
2. Search for "Google+ API"
3. Click on it and select "Enable"

### Step 3: Create OAuth 2.0 Credentials

1. Go to "APIs & Services" → "Credentials"
2. Click "Create Credentials" → "OAuth client ID"
3. Select "Web application"
4. Name: `FurniCommerce Web`
5. Add authorized origins:
   - `http://localhost:3000` (development)
   - `http://localhost:8080` (backend)
   - `https://yourdomain.com` (production)
6. Add authorized redirect URIs:
   - `http://localhost:3000` (development)
   - `https://yourdomain.com` (production)
7. Click "Create"
8. Copy the **Client ID**

### Step 4: Add Client ID to Frontend

**File:** `src/screens/common/LoginScreen.js` (line ~295)

```javascript
<GoogleOAuthProvider clientId="YOUR_GOOGLE_CLIENT_ID_HERE">
  <GoogleLogin
    onSuccess={this.handleGoogleSuccess}
    onError={this.handleGoogleError}
    theme="outline"
    size="large"
    width="100%"
    text="signin_with"
  />
</GoogleOAuthProvider>
```

### Google OAuth Response Example

The `credentialResponse.credential` contains a JWT token:

```
eyJhbGciOiJSUzI1NiIsImtpZCI6IjEyMyIsInR5cCI6IkpXVCJ9.
eyJpc3MiOiJodHRwczovL2FjY291bnRzLmdvb2dsZS5jb20iLCJhenAiOiIxMjM0NTY3ODkwLmFwcHMuZ29vZ2xldXNlcmNvbnRlbnQuY29tIiwiYXVkIjoiMTIzNDU2Nzg5MC5hcHBzLmdvb2dsZXVzZXJjb250ZW50LmNvbSIsInN1YiI6IjEwNzY5MTUwMzUwMDA2MTUwNzE2IiwiZW1haWwiOiJ1c2VyQGdtYWlsLmNvbSIsImVtYWlsX3ZlcmlmaWVkIjp0cnVlLCJuYW1lIjoiSm9obiBEb2UiLCJwaWN0dXJlIjoiaHR0cHM6Ly9saDMuZ29vZ2xldXNlcmNvbnRlbnQuY29tL2EtLzEyMy90ZXN0In0.
SIGNATURE
```

Decoded payload:
```json
{
  "iss": "https://accounts.google.com",
  "azp": "1234567890.apps.googleusercontent.com",
  "aud": "1234567890.apps.googleusercontent.com",
  "sub": "107691503500061507161",
  "email": "user@gmail.com",
  "email_verified": true,
  "name": "John Doe",
  "picture": "https://lh3.googleusercontent.com/..."
}
```

---

## OTP Mobile Login

### SMS Service Integration

#### Option 1: Twilio (Recommended)

**Backend Setup:**

1. Install Twilio library:
```bash
npm install twilio
```

2. Set environment variables:
```
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_PHONE_NUMBER=+1234567890
```

3. Send OTP endpoint:
```javascript
const twilio = require('twilio');
const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

app.post('/customers/otp/send', (req, res) => {
  const { phone } = req.body;
  const otp = Math.floor(100000 + Math.random() * 900000);
  
  // Store OTP in database with 10-min expiry
  storeOTP(phone, otp);
  
  // Send SMS
  client.messages.create({
    body: `Your Furnicommerce OTP is: ${otp}`,
    from: process.env.TWILIO_PHONE_NUMBER,
    to: phone
  })
    .then(message => {
      res.json({ result: true, message: "OTP sent successfully" });
    })
    .catch(error => {
      res.status(500).json({ result: false, message: error.message });
    });
});
```

#### Option 2: AWS SNS

```bash
npm install aws-sdk
```

#### Option 3: Firebase

```bash
npm install firebase-admin
```

### OTP Validation Rules

- **Length:** 6 digits (000000 - 999999)
- **Expiry:** 10 minutes
- **Max attempts:** 5 failed attempts before lockout
- **Resend limit:** 3 times per 30 minutes
- **Alphanumeric:** Numbers only (0-9)

---

## Error Handling

### Common Errors & Solutions

| Error | Cause | Solution |
|-------|-------|----------|
| "Google login failed" | Invalid Client ID | Check Client ID in GoogleOAuthProvider |
| "Google login failed" | App URL not in authorized origins | Add your URL to Google Cloud Console |
| "OTP sent to phone, but not received" | SMS service not configured | Set up Twilio/AWS SNS with correct credentials |
| "Invalid OTP" | Wrong OTP entered or expired | OTP expires after 10 minutes |
| "Please enter a valid phone number" | Phone < 10 digits | Ensure phone has at least 10 digits |
| "Login failed. Please try again" | Backend endpoint not implemented | Implement `/customers/oauth/google` endpoint |

### Frontend Error Messages

Displayed in alert box with color coding:

```css
.alert {
  background: #fff4f0;  /* Red background for errors */
  color: #9b2c2c;
}

.alert.alert-success {
  background: #f0fdf4;  /* Green background for success */
  color: #166534;
}
```

---

## Testing Guide

### Manual Testing

#### Test 1: Email/Password Login
1. Click "Email" tab
2. Enter valid email and password
3. Click "Sign in"
4. Expected: User logged in, redirected to appropriate page

#### Test 2: Google OAuth
1. Click "Email" tab
2. Click Google Sign-In button
3. Select Google account
4. Expected: User logged in without entering password

#### Test 3: OTP - Send
1. Click "Phone OTP" tab
2. Enter valid phone number (min 10 digits)
3. Click "Send OTP"
4. Expected: "OTP sent" message appears
5. UI changes to OTP verification screen

#### Test 4: OTP - Verify
1. After "Send OTP", enter 6-digit OTP
2. Click "Verify OTP"
3. Expected: User logged in or error message if OTP invalid

#### Test 5: Tab Switching
1. Switch between "Email" and "Phone OTP" tabs
2. Expected: Form clears, appropriate inputs shown

#### Test 6: Remember Me (UI Ready)
1. Check "Remember me" checkbox
2. Login
3. Expected: Checkbox state saved (backend implementation needed)

#### Test 7: Forgot Password Link
1. Click "Forgot?" link
2. Expected: Navigate to forgot password page

### Automated Testing (Jest/React Testing Library)

```javascript
import { render, screen, fireEvent } from '@testing-library/react';
import LoginScreen from './LoginScreen';

describe('LoginScreen OAuth', () => {
  test('renders email and OTP tabs', () => {
    render(<LoginScreen />);
    expect(screen.getByText('Email')).toBeInTheDocument();
    expect(screen.getByText('Phone OTP')).toBeInTheDocument();
  });

  test('switches to OTP tab', () => {
    render(<LoginScreen />);
    fireEvent.click(screen.getByText('Phone OTP'));
    expect(screen.getByPlaceholderText('+91 XXXXXXXXXX')).toBeInTheDocument();
  });

  test('validates phone number', async () => {
    render(<LoginScreen />);
    fireEvent.click(screen.getByText('Phone OTP'));
    fireEvent.click(screen.getByText('Send OTP'));
    expect(screen.getByText(/valid phone number/i)).toBeInTheDocument();
  });
});
```

---

## Security Considerations

### 1. Google OAuth Security
- ✅ Verify JWT token signature on backend (don't trust frontend decoding alone)
- ✅ Check token expiry
- ✅ Validate email domain if needed
- ✅ HTTPS only in production
- ✅ Never expose Client Secret in frontend code

### 2. OTP Security
- ✅ Generate cryptographically secure random OTP
- ✅ Store OTP hashed (bcrypt) in database, not plain text
- ✅ Set short expiry time (10 minutes)
- ✅ Rate limit OTP requests (3 per 30 minutes)
- ✅ Lock account after 5 failed attempts
- ✅ Use HTTPS for SMS delivery
- ✅ Log OTP attempts for fraud detection

### 3. LocalStorage Security
- ⚠️ Sensitive data stored in localStorage (user_id, user_email)
- ✅ Use HttpOnly cookies for session tokens (if applicable)
- ✅ Clear localStorage on logout
- ✅ Implement CSRF protection
- ✅ Validate session on backend before processing requests

### 4. API Security
- ✅ Use HTTPS in production
- ✅ Implement rate limiting on login endpoints
- ✅ Add CORS headers properly
- ✅ Validate all inputs on backend
- ✅ Use strong password hashing (bcrypt)
- ✅ Implement login attempt logging
- ✅ Add DDoS protection

### Best Practices

```javascript
// ❌ Don't do this
fetch('/api/login', {
  headers: { 'Authorization': 'Bearer ' + token }
})

// ✅ Do this with httpOnly cookie
fetch('/api/login', {
  credentials: 'include'
})

// ❌ Don't store in localStorage
localStorage.setItem('authToken', token);

// ✅ Store sensitive data in httpOnly cookie
// Set on backend: res.cookie('authToken', token, { httpOnly: true, secure: true });
```

---

## Troubleshooting

### Google OAuth Not Working

**Issue:** Google Sign-In button shows error

**Checklist:**
1. ✓ Is Client ID valid? Check in Google Cloud Console
2. ✓ Is app URL in authorized origins?
   - Go to Credentials → Your OAuth 2.0 app
   - Add `http://localhost:3000` and `https://yourdomain.com`
3. ✓ Is @react-oauth/google installed?
   ```bash
   npm install @react-oauth/google
   ```
4. ✓ Is GoogleOAuthProvider wrapping GoogleLogin?
5. ✓ Check browser console for detailed error

**Debug:**
```javascript
handleGoogleError = () => {
  console.error('Google OAuth Error:', arguments);
  // Add detailed logging
}
```

### OTP Not Sending

**Issue:** SMS not received after clicking "Send OTP"

**Checklist:**
1. ✓ Is SMS service (Twilio/AWS SNS) configured?
2. ✓ Are credentials stored in `.env` file?
3. ✓ Is phone number valid and in correct format?
4. ✓ Check backend logs for SMS service errors
5. ✓ Is `/customers/otp/send` endpoint implemented?

**Debug:**
```bash
# Test SMS service directly
curl -X POST http://localhost:8080/customers/otp/send \
  -H "Content-Type: application/json" \
  -d '{"phone":"9876543210"}'
```

### OTP Verification Failing

**Issue:** "Invalid OTP" error even though OTP is correct

**Checklist:**
1. ✓ Is OTP within 10-minute expiry?
2. ✓ Is OTP exactly 6 digits?
3. ✓ No leading/trailing spaces in input
4. ✓ Is `/customers/otp/verify` endpoint implemented?
5. ✓ Is backend checking OTP case-sensitively?

### Button Not Responding

**Issue:** Google or OTP buttons not clickable

**Checklist:**
1. ✓ Is `loading` state preventing clicks?
2. ✓ Is form being submitted (`e.preventDefault()` used)?
3. ✓ Are API calls completing successfully?
4. ✓ Check network tab in browser DevTools

### Styles Not Applying

**Issue:** LoginScreen looks like old version

**Checklist:**
1. ✓ Is `LoginScreen.css` in same directory as `.js`?
2. ✓ Is import statement correct?
   ```javascript
   import './LoginScreen.css'
   ```
3. ✓ Clear browser cache (Ctrl+Shift+Delete)
4. ✓ Restart dev server: `npm start`

---

## Deployment Checklist

### Before Going to Production

- [ ] Replace `YOUR_GOOGLE_CLIENT_ID` with actual Client ID
- [ ] Set production URLs in Google Cloud Console
- [ ] Implement all three backend endpoints
- [ ] Configure SMS service (Twilio/AWS SNS)
- [ ] Set up environment variables (.env file)
- [ ] Enable HTTPS on production
- [ ] Test all three login methods thoroughly
- [ ] Set up error logging/monitoring
- [ ] Configure rate limiting on backend
- [ ] Set up user data backup
- [ ] Document admin procedures for account recovery
- [ ] Test forgot password functionality
- [ ] Set up security monitoring
- [ ] Create user support documentation

### Environment Variables

```bash
# Backend .env
GOOGLE_OAUTH_SECRET=xxx
TWILIO_ACCOUNT_SID=xxx
TWILIO_AUTH_TOKEN=xxx
TWILIO_PHONE_NUMBER=+1234567890
JWT_SECRET=xxx
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=xxx
DB_NAME=furnicommerce

# Frontend .env (if needed)
REACT_APP_GOOGLE_CLIENT_ID=xxx
REACT_APP_API_URL=https://api.yourdomain.com
```

---

## Support & Resources

- [Google OAuth Documentation](https://developers.google.com/identity/protocols/oauth2)
- [Twilio SMS API](https://www.twilio.com/en-us/messaging/channels/sms)
- [React Documentation](https://react.dev)
- [Axios Documentation](https://axios-http.com)

---

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | Nov 16, 2025 | Initial implementation with Google OAuth & OTP |
| 1.1 | TBD | Apple Sign-In (optional future feature) |
| 2.0 | TBD | Two-factor authentication |

---

## License & Support

For issues or questions, contact the development team.

Last Updated: November 16, 2025
