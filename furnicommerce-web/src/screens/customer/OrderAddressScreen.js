import React, { useState } from 'react';
import { Link, useHistory } from 'react-router-dom';
import Navigation from '../../components/Navigation';
import PageHistory from '../../components/PageHistory';
import ApiCustomerService from '../../services/customer/ApiCustomerService';

const fields = [
    { name: 'flatNo', label: 'Flat or house number', inputMode: 'numeric', pattern: '[0-9]+', maxLength: 10 },
    { name: 'societyName', label: 'Building or society', autoComplete: 'address-line1', maxLength: 20, optional: true },
    { name: 'area', label: 'Area', autoComplete: 'address-line2', maxLength: 20 },
    { name: 'city', label: 'City', autoComplete: 'address-level2', maxLength: 20 },
    { name: 'state', label: 'State', autoComplete: 'address-level1', maxLength: 20 },
    { name: 'pinCode', label: 'PIN code', autoComplete: 'postal-code', inputMode: 'numeric', pattern: '[0-9]{6}', maxLength: 6 },
];

export default function OrderAddressScreen() {
    const history = useHistory();
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    async function saveAddress(event) {
        event.preventDefault();
        if (saving) return;

        const storage = window.localStorage;
        if (storage.getItem('status') !== 'true') {
            history.replace('/login');
            return;
        }

        const form = new FormData(event.currentTarget);
        const address = Object.fromEntries(fields.map(({ name }) => [name, form.get(name).trim()]));
        if (fields.some(({ name, optional }) => !optional && !address[name]) || Number(address.flatNo) > 2147483647) {
            setError('Check the house number and complete the required address fields.');
            return;
        }

        setError('');
        setSaving(true);
        try {
            const { data } = await ApiCustomerService.addOrderAddress({
                ...address,
                flatNo: Number(address.flatNo),
                userId: Number(storage.getItem('user_id')),
            });
            if (data.status !== 'OK' || !Number.isSafeInteger(data.result) || data.result <= 0) {
                throw new Error('Delivery address was not confirmed');
            }
            storage.setItem('address_id', data.result);
            storage.setItem('addressStatus', true);
            history.replace('/cart');
        } catch {
            setError('Could not save your delivery address. Please try again.');
            setSaving(false);
        }
    }

    return (
        <>
            <Navigation />
            <main className="flow-page flow-page--checkout">
                <PageHistory />
                <Link className="flow-back" to="/cart">← Back to cart</Link>
                <ol className="flow-steps" aria-label="Checkout progress">
                    <li aria-current="step">Delivery</li>
                    <li>Payment</li>
                </ol>
                <section className="flow-card" aria-labelledby="delivery-heading">
                    <h1 id="delivery-heading">Delivery address</h1>
                    <form className="flow-form" onSubmit={saveAddress} aria-busy={saving}>
                        <div className="flow-fields">
                            {fields.map(({ name, label, optional, ...attributes }) => (
                                <label className="flow-field" key={name}>
                                    <span>{label} {optional && <small>(optional)</small>}</span>
                                    <input name={name} required={!optional} {...attributes} />
                                </label>
                            ))}
                        </div>
                        {error && <p className="flow-message" role="alert">{error}</p>}
                        <button className="flow-primary" type="submit" disabled={saving}>
                            {saving ? 'Saving…' : 'Save delivery address'}
                        </button>
                    </form>
                </section>
            </main>
        </>
    );
}
