import React, { useState } from 'react';
import { useHistory } from 'react-router-dom';
import Navigation from '../../components/Navigation';
import ApiCustomerService, { forgetUser } from '../../services/customer/ApiCustomerService';

export default function ChangePasswordScreen() {
  const history = useHistory();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function changePassword(event) {
    event.preventDefault();
    setError('');
    setSaving(true);
    try {
      await ApiCustomerService.editUserPassword(currentPassword, newPassword);
      forgetUser();
      history.replace('/login', { notice: 'Password updated. Sign in with your new password.' });
    } catch (err) {
      const status = err.response?.status;
      setError(status === 401
        ? 'Check your current password or sign in again.'
        : status === 400
          ? 'Choose a password with at least 8 characters and at most 72 bytes.'
          : 'Could not change your password. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <Navigation />
      <main className="container py-4">
        <h1>Change password</h1>
        <form onSubmit={changePassword}>
          {error && <p className="alert alert-danger" role="alert">{error}</p>}
          <div className="form-group">
            <label htmlFor="current-password">Current password</label>
            <input id="current-password" type="password" autoComplete="current-password" className="form-control"
              value={currentPassword} onChange={event => setCurrentPassword(event.target.value)} required />
          </div>
          <div className="form-group">
            <label htmlFor="new-password">New password</label>
            <input id="new-password" type="password" autoComplete="new-password" className="form-control"
              value={newPassword} onChange={event => setNewPassword(event.target.value)} minLength={8} maxLength={72} required />
          </div>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving…' : 'Change password'}
          </button>
        </form>
      </main>
    </>
  );
}
