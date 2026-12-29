import React, { useState } from 'react';
import { Link, useHistory } from 'react-router-dom';
import Navigation from '../../components/Navigation';
import PageHistory from '../../components/PageHistory';
import ApiCustomerService from '../../services/customer/ApiCustomerService';
import '../common/LoginScreen.css';

export default function CreateAccountScreen() {
    const history = useHistory();
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    async function registerUser(event) {
        event.preventDefault();
        if (saving) return;

        const form = new FormData(event.currentTarget);
        const user = {
            firstName: form.get('firstName').trim(),
            lastName: form.get('lastName').trim(),
            email: form.get('email').trim(),
            password: form.get('password'),
            phone: form.get('phone').trim(),
        };

        setSaving(true);
        setError('');
        try {
            await ApiCustomerService.addUser(user);
            history.push('/login', { notice: 'Account created. You can now sign in.' });
        } catch (err) {
            const status = err.response?.status;
            setError(status === 409
                ? 'An account with this email already exists.'
                : status === 400
                    ? 'Check your details and use a password of at least 8 characters.'
                    : 'Could not create your account. Please try again.');
            setSaving(false);
        }
    }

    return (
        <>
            <Navigation />
            <main className="flow-page account-page">
                <PageHistory />
                <div className="account-shell">
                    <section className="flow-card account-panel" aria-labelledby="signup-heading">
                        <h1 id="signup-heading">Create an account</h1>
                        <form className="flow-form" onSubmit={registerUser} aria-busy={saving}>
                            {error && <p className="flow-message" role="alert">{error}</p>}
                            <div className="flow-fields">
                                <label className="flow-field">
                                    First name
                                    <input name="firstName" autoComplete="given-name" maxLength={20} required />
                                </label>
                                <label className="flow-field">
                                    Last name
                                    <input name="lastName" autoComplete="family-name" maxLength={20} required />
                                </label>
                            </div>
                            <label className="flow-field">
                                Email
                                <input name="email" type="email" autoComplete="email" maxLength={254} required />
                            </label>
                            <label className="flow-field">
                                Password
                                <input name="password" type="password" autoComplete="new-password"
                                    minLength={8} maxLength={72} aria-describedby="signup-password-hint" required />
                            </label>
                            <p id="signup-password-hint" className="flow-hint">Use at least 8 characters.</p>
                            <label className="flow-field">
                                <span>Phone <small>(optional)</small></span>
                                <input name="phone" type="tel" autoComplete="tel" maxLength={20} />
                            </label>
                            <button className="flow-primary" type="submit" disabled={saving}>
                                {saving ? 'Creating account…' : 'Create account'}
                            </button>
                        </form>
                        <p className="account-switch">Already have an account? <Link to="/login">Sign in</Link></p>
                    </section>
                    <div className="account-photo"><img src="/images/urbanfurnish-living-room.jpg" alt="" /></div>
                </div>
            </main>
        </>
    );
}
