import "../../App.css"
import React, { Component } from 'react'
import Header from "../../components/Header"
import { Link } from 'react-router-dom'
import Navigation from "../../components/Navigation";
import Footer from "../../components/Footer";
import ApiCustomerService from "../../services/customer/ApiCustomerService";
import { GoogleOAuthProvider, GoogleLogin } from '@react-oauth/google';
import './LoginScreen.css'

class LoginScreen extends Component {

  constructor(props) {
    super(props)
    this.state = {
      id: '',
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      phone: '',
      role: '',
      message: '',
      loginMode: 'email', // 'email', 'otp'
      otpPhone: '',
      otpCode: '',
      otpSent: false,
      loading: false,
      rememberMe: false,
    }
    this.authenticateUser = this.authenticateUser.bind(this);
    this.getCartSize = this.getCartSize.bind(this);
    this.updateUserCart = this.updateUserCart.bind(this);
    this.handleGoogleSuccess = this.handleGoogleSuccess.bind(this);
    this.handleSendOtp = this.handleSendOtp.bind(this);
    this.handleVerifyOtp = this.handleVerifyOtp.bind(this);
  }

  onChange = (e) =>
    this.setState({ [e.target.name]: e.target.value });

  onCheckboxChange = (e) =>
    this.setState({ [e.target.name]: e.target.checked });

  getCartSize() {
    setTimeout(() => {
      ApiCustomerService.getCartByUserId(JSON.parse(window.localStorage.getItem("user_id")))
        .then((res) => {
          JSON.stringify(window.localStorage.setItem("cart_size", res.data.result.length));
        });
    }, 1000);
  }

  updateUserCart() {
    let cartUserId = JSON.parse(window.localStorage.getItem("user_id"));
    let cartSize = JSON.parse(window.localStorage.getItem("cart_size"));
    if (cartSize > 0) {
      ApiCustomerService.updateCartUserId(cartUserId);
    }
    this.getCartSize();
  }
  authenticateUser = (e) => {
    e.preventDefault();
    let loginRequest = { email: this.state.email.trim().toLowerCase(), password: this.state.password.trim() };
    console.log('Login form submitted', loginRequest);
    ApiCustomerService.fetchUserByLoginrequest(loginRequest)
      .then(res => {
        console.log('Login response:', res);
        let user = res.data.result;
        user == null && this.setState({ message: 'Invalid Login Credentials' });
        user !== null && this.setState({
          id: user.id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          phone: user.phone,
          role: user.role,
          message: '',
          cart: [],
        })
        user != null && alert("User Login successfully By " + user.role)
        user != null && this.setState({ message: 'User Login successfully.' });
        user != null && window.localStorage.setItem("status", true);
        user != null && window.localStorage.setItem("user_fname", user.firstName);
        user != null && window.localStorage.setItem("user_lname", user.lastName);
        user != null && window.localStorage.setItem("user_email", user.email);
        user != null && window.localStorage.setItem("user_phone", user.phone);
        user != null && window.localStorage.setItem("user_role", user.role);

        user != null && JSON.stringify(window.localStorage.setItem("user_id", user.id));
        user != null && user.role === 'CUSTOMER' && this.updateUserCart();
        user != null && user.role === 'SUPPLIER' && this.props.history.push('/supplierhome');
        user != null && user.role === 'DELIVERY_BOY' && this.props.history.push('/deliveryboyhome');
        user != null && user.role === 'ADMIN' && this.props.history.push('/adminhome');
        user != null && user.role === 'CUSTOMER' && this.props.history.push('/home');
      })
      .catch(err => {
        console.log('Login error:', err);
        this.setState({ message: 'Login failed. Please try again.' });
      });
  }

  handleGoogleSuccess = (credentialResponse) => {
    this.setState({ loading: true });
    const token = credentialResponse.credential;
    
    // Decode JWT to get user info
    const tokenParts = token.split('.');
    const decodedToken = JSON.parse(atob(tokenParts[1]));
    
    const googleData = {
      token: token,
      email: decodedToken.email,
      name: decodedToken.name,
    };

    ApiCustomerService.loginWithGoogle(googleData)
      .then(res => {
        let user = res.data.result;
        if (user) {
          this.setState({
            id: user.id,
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            phone: user.phone,
            role: user.role,
            message: 'Logged in with Google successfully!',
            loading: false,
          });
          
          window.localStorage.setItem("status", true);
          window.localStorage.setItem("user_fname", user.firstName);
          window.localStorage.setItem("user_lname", user.lastName);
          window.localStorage.setItem("user_email", user.email);
          window.localStorage.setItem("user_phone", user.phone);
          window.localStorage.setItem("user_role", user.role);
          window.localStorage.setItem("user_id", user.id);

          if (user.role === 'CUSTOMER') {
            this.updateUserCart();
            setTimeout(() => this.props.history.push('/home'), 1000);
          } else if (user.role === 'SUPPLIER') {
            this.props.history.push('/supplierhome');
          } else if (user.role === 'DELIVERY_BOY') {
            this.props.history.push('/deliveryboyhome');
          } else if (user.role === 'ADMIN') {
            this.props.history.push('/adminhome');
          }
        }
      })
      .catch(err => {
        this.setState({ 
          message: 'Google login failed. Please try again or create an account.',
          loading: false 
        });
      });
  }

  handleGoogleError = () => {
    this.setState({ 
      message: 'Google login failed. Please try again.',
      loading: false 
    });
  }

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
          this.setState({
            id: user.id,
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            phone: user.phone,
            role: user.role,
            message: 'Logged in with OTP successfully!',
            loading: false,
          });

          window.localStorage.setItem("status", true);
          window.localStorage.setItem("user_fname", user.firstName);
          window.localStorage.setItem("user_lname", user.lastName);
          window.localStorage.setItem("user_email", user.email);
          window.localStorage.setItem("user_phone", user.phone);
          window.localStorage.setItem("user_role", user.role);
          window.localStorage.setItem("user_id", user.id);

          if (user.role === 'CUSTOMER') {
            this.updateUserCart();
            setTimeout(() => this.props.history.push('/home'), 1000);
          } else if (user.role === 'SUPPLIER') {
            this.props.history.push('/supplierhome');
          } else if (user.role === 'DELIVERY_BOY') {
            this.props.history.push('/deliveryboyhome');
          } else if (user.role === 'ADMIN') {
            this.props.history.push('/adminhome');
          }
        }
      })
      .catch(err => {
        this.setState({ 
          message: 'Invalid OTP. Please try again.',
          loading: false 
        });
      });
  }


  render() {
    const { loginMode, message, otpSent, loading, otpPhone, otpCode, email, password } = this.state;

    return (
      <div>
        <Navigation />
        <div className="login-page">
          <div className="login-card">
            <div className="login-card-left">
              <div className="brand">Furnicommerce</div>
              <h2>Welcome back</h2>
              <p className="muted">Sign in to manage your orders and continue shopping</p>
            </div>
            <div className="login-card-right">
              <Header title="" />
              <div className="card-content">
                {message && <div className={`alert ${message.includes('successfully') ? 'alert-success' : ''}`}>{message}</div>}
                
                {/* Login Mode Tabs */}
                <div className="login-tabs">
                  <button 
                    className={`tab-btn ${loginMode === 'email' ? 'active' : ''}`}
                    onClick={() => this.setState({ loginMode: 'email', message: '' })}
                  >
                    Email
                  </button>
                  <button 
                    className={`tab-btn ${loginMode === 'otp' ? 'active' : ''}`}
                    onClick={() => this.setState({ loginMode: 'otp', message: '' })}
                  >
                    Phone OTP
                  </button>
                </div>

                {/* Email Login */}
                {loginMode === 'email' && (
                  <form className="login-form" onSubmit={this.authenticateUser}>
                    <div className="input-group">
                      <label>Email</label>
                      <input
                        type="email"
                        className="input"
                        placeholder="name@gmail.com"
                        name="email"
                        value={email}
                        onChange={this.onChange}
                        required
                      />
                    </div>

                    <div className="input-group">
                      <label>Password</label>
                      <input
                        type="password"
                        className="input"
                        placeholder="●●●●●●"
                        name="password"
                        value={password}
                        onChange={this.onChange}
                        required
                      />
                    </div>

                    <div className="form-row">
                      <label className="remember">
                        <input type="checkbox" name="rememberMe" onChange={this.onCheckboxChange} /> 
                        Remember me
                      </label>
                      <Link to="/create-account" className="forgot">Forgot?</Link>
                    </div>

                    <button type="submit" className="btn-submit" disabled={loading}>
                      {loading ? 'Signing in...' : 'Sign in'}
                    </button>

                    <div className="divider"><span>or</span></div>

                    {/* Google OAuth Button */}
                    <div className="google-login-wrapper">
                      <GoogleOAuthProvider clientId="YOUR_GOOGLE_CLIENT_ID">
                        <GoogleLogin
                          onSuccess={this.handleGoogleSuccess}
                          onError={this.handleGoogleError}
                          theme="outline"
                          size="large"
                          width="100%"
                          text="signin_with"
                        />
                      </GoogleOAuthProvider>
                    </div>

                    <div className="create">New user? <Link to="/create-account">Create account</Link></div>
                  </form>
                )}

                {/* OTP Login */}
                {loginMode === 'otp' && (
                  <form className="login-form">
                    {!otpSent ? (
                      <>
                        <div className="input-group">
                          <label>Mobile Number</label>
                          <input
                            type="tel"
                            className="input"
                            placeholder="+91 XXXXXXXXXX"
                            name="otpPhone"
                            value={otpPhone}
                            onChange={this.onChange}
                            required
                          />
                          <small className="hint">We'll send you an OTP on this number</small>
                        </div>

                        <button 
                          type="button" 
                          className="btn-submit" 
                          onClick={this.handleSendOtp}
                          disabled={loading}
                        >
                          {loading ? 'Sending...' : 'Send OTP'}
                        </button>
                      </>
                    ) : (
                      <>
                        <div className="input-group">
                          <label>Enter OTP</label>
                          <input
                            type="text"
                            className="input"
                            placeholder="Enter 6-digit OTP"
                            name="otpCode"
                            value={otpCode}
                            onChange={this.onChange}
                            maxLength="6"
                            required
                          />
                          <small className="hint">Sent to {otpPhone}</small>
                        </div>

                        <button 
                          type="button" 
                          className="btn-submit" 
                          onClick={this.handleVerifyOtp}
                          disabled={loading}
                        >
                          {loading ? 'Verifying...' : 'Verify OTP'}
                        </button>

                        <button 
                          type="button" 
                          className="btn-resend" 
                          onClick={() => this.setState({ otpSent: false, otpCode: '', message: '' })}
                        >
                          Change phone number
                        </button>
                      </>
                    )}

                    <div className="create">New user? <Link to="/create-account">Create account</Link></div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }
}
export default LoginScreen



