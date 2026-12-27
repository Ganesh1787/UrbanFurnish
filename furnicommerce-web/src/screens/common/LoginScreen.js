import React, { useState } from 'react';
import { Link, useHistory, useLocation } from 'react-router-dom';
import Navigation from '../../components/Navigation';
import ApiCustomerService, { forgetUser, homeForRole, rememberUser } from '../../services/customer/ApiCustomerService';
import './LoginScreen.css';

export default function LoginScreen() {
  const history = useHistory();
  const { state } = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function signIn(event) {
    event.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await ApiCustomerService.fetchUserByLoginrequest({ email: email.trim(), password });
      const user = response.data.result;
      forgetUser();
      rememberUser(user);

      if (user.role === 'CUSTOMER') {
        const count = await ApiCustomerService.getCartByUserId(user.id, { timeout: 2500 })
          .then(({ data }) => Array.isArray(data.result) ? data.result.length : 0)
          .catch(() => 0);
        if (window.localStorage.getItem('user_id') === String(user.id)) {
          window.localStorage.setItem('cart_size', count);
        }
      }

      setPassword('');
      history.replace(homeForRole(user.role));
    } catch (err) {
      setPassword('');
      setLoading(false);
      setError(err.response?.status === 401
        ? 'Email or password is incorrect.'
        : 'Sign-in is unavailable. Please try again.');
    }
  }

  return (
    <>
      <Navigation />
      <main className="login-page">
        <div className="login-card">
          <div className="login-card-left">
            <div className="brand">Furnicommerce</div>
            <h2>Welcome back</h2>
            <p className="muted">Sign in to manage your orders and continue shopping.</p>
          </div>
          <div className="login-card-right">
            <div className="card-content">
              {state?.notice && <p className="alert alert-success" role="status">{state.notice}</p>}
              {error && <p className="alert alert-danger" role="alert">{error}</p>}
              <form className="login-form" onSubmit={signIn}>
                <div className="input-group">
                  <label htmlFor="login-email">Email</label>
                  <input id="login-email" name="email" type="email" autoComplete="username"
                    className="input" value={email} onChange={event => setEmail(event.target.value)} required />
                </div>
                <div className="input-group">
                  <label htmlFor="login-password">Password</label>
                  <input id="login-password" name="password" type="password" autoComplete="current-password"
                    className="input" value={password} onChange={event => setPassword(event.target.value)} required />
                </div>
                <button type="submit" className="btn-submit" disabled={loading}>
                  {loading ? 'Signing in…' : 'Sign in'}
                </button>
                <div className="create">New user? <Link to="/create-account">Create account</Link></div>
              </form>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
