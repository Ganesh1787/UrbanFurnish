import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { send } from 'emailjs-com';
import Navigation from '../../components/Navigation';
import PageHistory from '../../components/PageHistory';
import ApiCustomerService from '../../services/customer/ApiCustomerService';

const price = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 });
const methods = [
    { value: 'CREDIT', label: 'Credit card' },
    { value: 'DEBIT', label: 'Debit card' },
];

function notifyCustomer(orderId) {
    const storage = window.localStorage;
    const email = storage.getItem('user_email');
    if (!email) return;

    const message = {
        from_name: 'UrbanFurnish',
        to_name: storage.getItem('user_fname'),
        message: 'Your UrbanFurnish order #' + orderId + ' has been placed.',
        reply_to: email,
    };
    send('service_f7zt5z9', 'template_5y6ewok', message, 'ZjarA1k9HJHWgzCAm').catch(() => {});
}

export default function PaymentScreen() {
    const storage = window.localStorage;
    const attempts = window.sessionStorage;
    const userId = Number(storage.getItem('user_id'));
    const addressId = Number(storage.getItem('address_id'));
    const total = Number(storage.getItem('total_price'));
    const attemptKey = 'urbanfurnish.checkout.' + userId + '.' + addressId;
    const [method, setMethod] = useState('CREDIT');
    const [submitting, setSubmitting] = useState(false);
    const [orderId, setOrderId] = useState(null);
    const [attempt, setAttempt] = useState(() => attempts.getItem(attemptKey));
    const [error, setError] = useState('');
    const ready = storage.getItem('status') === 'true'
        && Number.isSafeInteger(userId) && userId > 0
        && Number.isSafeInteger(addressId) && addressId > 0
        && Number.isFinite(total) && total > 0;

    async function placeOrder(event) {
        event.preventDefault();
        if (!ready || submitting || attempt || attempts.getItem(attemptKey)) return;

        setSubmitting(true);
        setError('');
        try {
            attempts.setItem(attemptKey, 'pending');
            setAttempt('pending');

            const { data: order } = await ApiCustomerService.addorders(total, userId);
            if (order.status === 'INTERNAL_SERVER_ERROR') {
                attempts.removeItem(attemptKey);
                setAttempt(null);
                setError('Could not create your order. Please try again.');
                return;
            }
            if (order.status !== 'OK' || !Number.isSafeInteger(order.result) || order.result <= 0) {
                throw new Error('Order creation was not confirmed.');
            }

            const id = order.result;
            attempts.setItem(attemptKey, String(id));
            setAttempt(String(id));

            const { data: details } = await ApiCustomerService.addDetails(userId, id);
            if (details.status !== 'OK' || !Number.isSafeInteger(details.result) || details.result <= 0) {
                throw new Error('Order items were not confirmed.');
            }
            const { data: payment } = await ApiCustomerService.addpaymentDetails({
                paymentType: method,
                deliveryBoyId: details.result,
                orderId: id,
            });
            if (payment.status !== 'OK') throw new Error('Payment method was not recorded.');

            const { data: address } = await ApiCustomerService.addOrderIdtoOrderAddress(addressId, id);
            if (address.status !== 'OK') throw new Error('Delivery address was not linked.');

            storage.setItem('cart_size', '0');
            storage.removeItem('total_price');
            storage.removeItem('address_id');
            storage.setItem('addressStatus', false);
            attempts.removeItem(attemptKey);
            setAttempt(null);
            setOrderId(id);
            notifyCustomer(id);
        } catch {
            setError('Could not confirm all checkout steps.');
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <>
            <Navigation />
            <main className="flow-page flow-page--checkout">
                <PageHistory />
                <Link className="flow-back" to="/cart">← Back to cart</Link>
                <ol className="flow-steps" aria-label="Checkout progress">
                    <li>Delivery</li>
                    <li aria-current="step">Payment</li>
                </ol>
                <section className="flow-card" aria-labelledby="payment-heading">
                    <h1 id="payment-heading">{orderId ? 'Order placed' : 'Payment'}</h1>

                    {orderId ? (
                        <>
                            <p className="flow-message" role="status">Order #{orderId} was placed.</p>
                            <Link className="flow-primary" to="/myaccount/orderhistory">View order history</Link>
                        </>
                    ) : !ready ? (
                        <p className="flow-message" role="status">Open your cart to review your delivery address and order total.</p>
                    ) : (
                        <form className="flow-form" onSubmit={placeOrder} aria-busy={submitting}>
                            <div className="flow-total"><span>Order total</span><strong>{price.format(total)}</strong></div>
                            <fieldset className="flow-options" disabled={submitting || Boolean(attempt)}>
                                <legend>Payment method</legend>
                                {methods.map(({ value, label }) => (
                                    <label key={value}>
                                        <input
                                            type="radio"
                                            name="paymentMethod"
                                            value={value}
                                            checked={method === value}
                                            onChange={() => setMethod(value)}
                                        />
                                        {label}
                                    </label>
                                ))}
                            </fieldset>
                            <p className="flow-hint">Demo checkout. Your payment method is recorded without a charge.</p>
                            {error && <p className="flow-message" role="alert">{error}</p>}
                            {attempt && !submitting && (
                                <p className="flow-message" role="status">
                                    {attempt === 'pending' ? 'An order may already exist.' : 'Order reference #' + attempt + '.'}{' '}
                                    <Link to="/myaccount/orderhistory">Check order history</Link> before trying checkout again.
                                </p>
                            )}
                            <button className="flow-primary" type="submit" disabled={submitting || Boolean(attempt)}>
                                {submitting ? 'Placing order…' : 'Place order'}
                            </button>
                        </form>
                    )}
                </section>
            </main>
        </>
    );
}
