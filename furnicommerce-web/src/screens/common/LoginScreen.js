import React, { useState } from 'react';
import { Link, useHistory, useLocation } from 'react-router-dom';
import Navigation from '../../components/Navigation';
import PageHistory from '../../components/PageHistory';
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
    if (loading) return;
    setLoading(true);
    setError('');

    try {
      const response = await ApiCustomerService.fetchUserByLoginrequest({ email: email.trim(), password });
      const user = response.data.result;
      forgetUser();
      rememberUser(user);

      if (user.role === 'CUSTOMER') {
        const count = await ApiCustomerService.getCartByUserId(user.id, { timeout: 2500 })
          .then(({ data }) => Array.isArray(data.result)
            ? data.result.reduce((count, item) => count + Number(item.qty), 0)
            : 0)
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
      <main className="flow-page account-page">
          <PageHistory />
        <div className="account-shell">
          <section className="flow-card account-panel" aria-labelledby="sign-in-heading">
            <h1 id="sign-in-heading">Sign in</h1>
            <form className="flow-form" onSubmit={signIn} aria-busy={loading}>
              {state?.notice && <p className="flow-message" role="status">{state.notice}</p>}
              {error && <p className="flow-message" role="alert">{error}</p>}
              <label className="flow-field">
                Email
                <input name="email" type="email" autoComplete="username"
                  value={email} onChange={event => setEmail(event.target.value)} required />
              </label>
              <label className="flow-field">
                Password
                <input name="password" type="password" autoComplete="current-password"
                  value={password} onChange={event => setPassword(event.target.value)} required />
              </label>
              <button type="submit" className="flow-primary" disabled={loading}>
                {loading ? 'Signing in…' : 'Sign in'}
              </button>
            </form>
            <p className="account-switch">New to UrbanFurnish? <Link to="/create-account">Create an account</Link></p>
          </section>
          <div className="account-photo"><img src="/images/urbanfurnish-living-room.jpg" alt="" /></div>
        </div>
      </main>
    </>
  );
}
