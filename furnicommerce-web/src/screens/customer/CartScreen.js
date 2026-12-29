import React, { Component } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faTrashAlt } from '@fortawesome/free-solid-svg-icons';
import Navigation from '../../components/Navigation';
import PageHistory from '../../components/PageHistory';
import ProductImage from '../../components/ProductImage';
import ApiCustomerService from '../../services/customer/ApiCustomerService';

const price = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
});

export default class CartScreen extends Component {
    state = {
        cart: [],
        total: 0,
        savings: 0,
        itemCount: 0,
        status: 'loading',
        changingItem: null,
        feedback: '',
    };

    componentDidMount() {
        this.mounted = true;
        this.userId = ApiCustomerService.initializeStorefrontCart();
        const storage = window.localStorage;
        if (storage.getItem('status') === 'true' || Number(storage.getItem('cart_size')) > 0) {
            this.loadCart();
        } else {
            this.setState({ status: 'ready' });
        }
    }

    componentWillUnmount() {
        this.mounted = false;
    }

    loadCart = async (showLoading = true) => {
        if (showLoading) this.setState({ status: 'loading' });
        try {
            const { data } = await ApiCustomerService.getCartByUserId(this.userId);
            if (data.status !== 'OK' || !Array.isArray(data.result)) throw new Error('Invalid cart');

            const cart = data.result;
            const itemCount = cart.reduce((sum, item) => sum + item.qty, 0);
            if (Number(window.localStorage.getItem('user_id')) === this.userId) {
                window.localStorage.setItem('cart_size', itemCount);
            }
            if (!this.mounted) return;

            let total = 0;
            let savings = 0;
            if (cart.length > 0) {
                const [{ data: totalData }, { data: savingsData }] = await Promise.all([
                    ApiCustomerService.getTAmtUserId(this.userId),
                    ApiCustomerService.getSAmtByUserId(this.userId),
                ]);
                if (totalData.status !== 'OK' || savingsData.status !== 'OK'
                    || !Number.isFinite(totalData.result) || !Number.isFinite(savingsData.result)) {
                    throw new Error('Invalid cart totals');
                }
                total = totalData.result;
                savings = Math.max(0, savingsData.result);
            }

            if (this.mounted) this.setState({ cart, total, savings, itemCount, status: 'ready' });
        } catch {
            if (this.mounted) this.setState({ status: 'error' });
        }
    };

    updateItem = async (item, remove) => {
        if (this.state.changingItem !== null) return;
        this.setState({ changingItem: item.id, feedback: '' });

        try {
            if (remove) {
                const { data } = await ApiCustomerService.deleteCartByUserId(item.id);
                if (data.status !== 'OK') throw new Error('Removal was not confirmed');
            } else {
                await ApiCustomerService.addProductToStorefrontCart(item.productId);
            }
            if (this.mounted) {
                this.setState({ feedback: remove ? item.productName + ' removed.' : 'Added another ' + item.productName + '.' });
                await this.loadCart(false);
            }
        } catch {
            if (this.mounted) this.setState({
                feedback: (remove ? 'Could not remove ' : 'Could not add another ') + item.productName + '. Try again.',
            });
        } finally {
            if (this.mounted) this.setState({ changingItem: null });
        }
    };

    addAddress = () => {
        const storage = window.localStorage;
        if (storage.getItem('status') !== 'true') {
            this.props.history.push('/login');
            return;
        }

        storage.removeItem('address_id');
        storage.setItem('addressStatus', true);
        this.props.history.push('/orderaddress');
    };

    placeOrder = () => {
        const storage = window.localStorage;
        const addressId = Number(storage.getItem('address_id'));
        if (storage.getItem('status') !== 'true'
            || storage.getItem('addressStatus') !== 'true'
            || !Number.isSafeInteger(addressId) || addressId <= 0) {
            this.addAddress();
            return;
        }

        storage.setItem('total_price', this.state.total);
        storage.setItem('addressStatus', false);
        this.props.history.push('/payment');
    };

    render() {
        const { cart, total, savings, itemCount, status, changingItem, feedback } = this.state;
        const storage = window.localStorage;
        const signedIn = storage.getItem('status') === 'true';
        const addressId = Number(storage.getItem('address_id'));
        const hasAddress = signedIn && storage.getItem('addressStatus') === 'true'
            && Number.isSafeInteger(addressId) && addressId > 0;

        return (
            <>
                <Navigation />
                <main className="shopping-cart">
                    <PageHistory />
                    <header className="shopping-cart__heading">
                        <h1>Your cart</h1>
                        {status === 'ready' && cart.length > 0 && <Link to="/home">Continue shopping</Link>}
                    </header>
                    <p className="shopping-cart__feedback" role="status">{feedback}</p>

                    {status === 'loading' && <p className="shopping-cart__notice" role="status">Loading your cart…</p>}
                    {status === 'error' && (
                        <div className="shopping-cart__notice" role="alert">
                            <p>Could not load your cart.</p>
                            <button type="button" className="shopping-cart__secondary" onClick={() => this.loadCart()}>Try again</button>
                        </div>
                    )}
                    {status === 'ready' && cart.length === 0 && (
                        <div className="shopping-cart__notice">
                            <h2>Your cart is empty</h2>
                            <Link className="shopping-cart__primary" to="/home">Continue shopping</Link>
                        </div>
                    )}

                    {status === 'ready' && cart.length > 0 && (
                        <div className="shopping-cart__layout">
                            <section className="shopping-cart__items" aria-labelledby="cart-items-heading">
                                <h2 id="cart-items-heading">Items ({itemCount})</h2>
                                <ul>
                                    {cart.map((item) => (
                                        <li className="shopping-cart__item" key={item.id} aria-busy={changingItem === item.id}>
                                            <Link
                                                className="shopping-cart__product"
                                                to="/product-details"
                                                onClick={() => storage.setItem('product_id', item.productId)}
                                            >
                                                <span className="shopping-cart__photo"><ProductImage productName={item.productName} /></span>
                                                <div>
                                                    <h3>{item.productName}</h3>
                                                    <p>{price.format(item.finalPrice)} each</p>
                                                </div>
                                            </Link>
                                            <div className="shopping-cart__item-price">
                                                <strong>{price.format(item.finalPrice * item.qty)}</strong>
                                                {item.price > item.finalPrice && <del>{price.format(item.price * item.qty)}</del>}
                                            </div>
                                            <div className="shopping-cart__quantity">
                                                <button
                                                    type="button"
                                                    aria-label={`Remove ${item.productName} from cart`}
                                                    disabled={changingItem !== null}
                                                    onClick={() => this.updateItem(item, true)}
                                                >
                                                    <FontAwesomeIcon icon={faTrashAlt} aria-hidden="true" />
                                                </button>
                                                <span><span className="visually-hidden">Quantity </span>{item.qty}</span>
                                                <button
                                                    type="button"
                                                    aria-label={`Add one more ${item.productName}`}
                                                    disabled={changingItem !== null}
                                                    onClick={() => this.updateItem(item, false)}
                                                >
                                                    <FontAwesomeIcon icon={faPlus} aria-hidden="true" />
                                                </button>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            </section>
                            <aside className="shopping-cart__summary" aria-labelledby="cart-summary-heading">
                                <h2 id="cart-summary-heading">Order summary</h2>
                                <dl>
                                    <div>
                                        <dt>Items subtotal</dt>
                                        <dd>{price.format(total + savings)}</dd>
                                    </div>
                                    {savings > 0 && (
                                        <div>
                                            <dt>Savings</dt>
                                            <dd>−{price.format(savings)}</dd>
                                        </div>
                                    )}
                                    <div className="shopping-cart__total">
                                        <dt>Total</dt>
                                        <dd>{price.format(total)}</dd>
                                    </div>
                                </dl>
                                <button
                                    type="button"
                                    className="shopping-cart__primary"
                                    disabled={changingItem !== null}
                                    onClick={this.placeOrder}
                                >
                                    {hasAddress ? 'Continue to payment' : signedIn ? 'Add delivery address' : 'Sign in to checkout'}
                                </button>
                                {hasAddress && (
                                    <button
                                        type="button"
                                        className="shopping-cart__secondary"
                                        disabled={changingItem !== null}
                                        onClick={this.addAddress}
                                    >
                                        Change delivery address
                                    </button>
                                )}
                            </aside>
                        </div>
                    )}
                </main>
            </>
        );
    }
}
