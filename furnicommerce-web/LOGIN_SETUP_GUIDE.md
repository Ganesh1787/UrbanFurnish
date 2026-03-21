# LoginScreen Enhancement - Setup Guide

## ✅ What's Been Implemented

### 1. **Modern Login UI**
- Beautiful split-card design with gradient backgrounds
- Responsive layout (mobile & desktop friendly)
- Smooth transitions and hover effects

### 2. **Google OAuth Integration**
- Google Sign-In button using `@react-oauth/google`
- Token verification and JWT decoding
- Auto-login with user data mapping
- Already installed: `@react-oauth/google` package

### 3. **Mobile OTP Login**
- Tab-based login: Email or Phone OTP
- Send OTP to mobile number
- Verify OTP and login
- Complete UI and state management ready

### 4. **Backend API Methods Added**
In `src/services/customer/ApiCustomerService.js`:
- `loginWithGoogle(tokenData)` - Handle Google OAuth login
- `sendOtpToPhone(phone)` - Send OTP to phone
- `verifyOtpLogin(otpData)` - Verify OTP and login

---

## 📋 Required Setup Steps

### Step 1: Configure Google OAuth
**File:** `src/screens/common/LoginScreen.js` (Line ~295)

Replace `YOUR_GOOGLE_CLIENT_ID` with your actual Google Client ID:

```javascript
<GoogleOAuthProvider clientId="YOUR_GOOGLE_CLIENT_ID">
```

**To get Google Client ID:**
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project (or select existing)
3. Enable "Google+ API"
4. Create OAuth 2.0 credentials (Web application)
5. Add your app URLs to authorized origins
6. Copy the **Client ID**

### Step 2: Backend Endpoints Required

Your backend needs to implement these endpoints:

#### `POST /customers/oauth/google`
```json
Request Body:
{
  "token": "JWT_TOKEN",
  "email": "user@gmail.com",
  "name": "User Name"
}

Response:
{
  "result": {
    "id": 123,
    "firstName": "User",
    "lastName": "Name",
    "email": "user@gmail.com",
    "phone": "9876543210",
    "role": "CUSTOMER"
  }
}
```

#### `POST /customers/otp/send`
```json
Request Body:
{
  "phone": "9876543210"
}

Response:
{
  "message": "OTP sent successfully",
  "result": true
}
```

#### `POST /customers/otp/verify`
```json
Request Body:
{
  "phone": "9876543210",
  "otp": "123456"
}

Response:
{
  "result": {
    "id": 123,
    "firstName": "User",
    "lastName": "Name",
    "email": "user@gmail.com",
    "phone": "9876543210",
    "role": "CUSTOMER"
  }
}
```

### Step 3: Install Dependencies (if not already done)
```bash
npm install @react-oauth/google
```

### Step 4: Test Locally
```bash
npm start
```

Navigate to login page and test:
- ✅ Email/Password login (existing)
- ✅ Click "Phone OTP" tab
- ✅ Try tab switching
- ✅ Google OAuth button (will need valid Client ID to work)

---

## 🎨 UI Features

### Login Tabs
- Email: Traditional email/password login
- Phone OTP: SMS-based login with tabs for send/verify

### States Managed
- `loginMode`: Which login method is active
- `otpSent`: Whether OTP has been sent
- `loading`: Loading spinner during API calls
- `otpPhone`, `otpCode`: OTP form data

### Styling
- Clean, modern design matching furniture e-commerce aesthetic
- Color scheme: Blue gradients (#2b6ef6, #6fb3ff)
- Responsive breakpoint: 820px
- Error/success messages with different colors

---

## 🔧 Troubleshooting

### Google OAuth not working?
- Check Client ID is valid
- Ensure app URL is in authorized origins in Google Cloud Console
- Check browser console for detailed error messages

### OTP methods returning errors?
- Ensure backend endpoints are implemented
- Check CORS is enabled for your frontend domain
- Verify request/response JSON format matches

### Styling looks off?
- Ensure `LoginScreen.css` is in the same directory as `LoginScreen.js`
- Import statement should be: `import './LoginScreen.css'`
- Clear browser cache (Ctrl+Shift+Delete) if styles don't update

---

## 📝 Files Modified

1. **`src/screens/common/LoginScreen.js`** - Complete rewrite with Google OAuth & OTP
2. **`src/screens/common/LoginScreen.css`** - Enhanced modern styles + tabs
3. **`src/services/customer/ApiCustomerService.js`** - Added 3 new methods for OAuth/OTP

## 🚀 Next Steps (Optional)

1. Implement backend endpoints
2. Get Google Client ID from Google Cloud Console
3. Add SMS service integration (Twilio, AWS SNS, etc.) for OTP
4. Test all login flows
5. Add email verification for new OAuth users
6. Implement "Remember me" functionality
