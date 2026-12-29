import React, { Component } from 'react';
import { Link } from 'react-router-dom';
import AddToCartButton from '../../components/AddToCartButton';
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

export default class ProductDetailsScreen extends Component {
    productId = Number(window.localStorage.getItem('product_id'));

    state = {
        product: null,
        status: 'loading',
        isAdding: false,
        feedback: '',
    };

    componentDidMount() {
        this.mounted = true;
        ApiCustomerService.initializeStorefrontCart();
        if (Number.isSafeInteger(this.productId) && this.productId > 0) {
            this.loadProduct();
        } else {
            this.setState({ status: 'no-product' });
        }
    }

    componentWillUnmount() {
        this.mounted = false;
    }

    loadProduct = async () => {
        this.setState({ status: 'loading' });
        try {
            const { data } = await ApiCustomerService.fetchProductsById(this.productId);
            if (!data.result?.id) throw new Error('Product unavailable');
            if (this.mounted) this.setState({ product: data.result, status: 'ready' });
        } catch {
            if (this.mounted) this.setState({ status: 'error' });
        }
    };

    addProductToCart = async () => {
        const { product, isAdding } = this.state;
        if (isAdding || !product || product.qty <= 0) return;
        this.setState({ isAdding: true, feedback: '' });

        let feedback;
        try {
            await ApiCustomerService.addProductToStorefrontCart(product.id);
            feedback = 'Added to cart.';
        } catch {
            feedback = 'Could not add this item to your cart.';
        }

        if (this.mounted) this.setState({ isAdding: false, feedback });
    };

    render() {
        const { product, status, isAdding, feedback } = this.state;
        const savings = product ? product.price - product.finalPrice : 0;

        return (
            <>
                <Navigation />
                <main className="product-detail">
                    <PageHistory />
                    <Link className="product-detail__back" to="/product-category">
                        <span aria-hidden="true">←</span> Back to catalog
                    </Link>

                    {status === 'loading' && <p role="status">Loading product…</p>}
                    {status === 'no-product' && <p>Choose a product from the catalog to see its details.</p>}
                    {status === 'error' && (
                        <div className="product-detail__notice" role="alert">
                            <p>Could not load this product.</p>
                            <button type="button" onClick={this.loadProduct}>Try again</button>
                        </div>
                    )}

                    {status === 'ready' && (
                        <div className="product-detail__layout">
                            <div className="product-detail__photo">
                                <ProductImage productName={product.productName} alt={product.productName} loading="eager" />
                                <p className="product-detail__photo-fallback">Image unavailable</p>
                            </div>

                            <section className="product-detail__summary" aria-labelledby="product-heading">
                                <h1 id="product-heading">{product.productName}</h1>

                                <div className="product-detail__pricing">
                                    <p className="product-detail__price">
                                        <strong>{price.format(product.finalPrice)}</strong>
                                        {savings > 0 && <del>{price.format(product.price)}</del>}
                                    </p>
                                    {savings > 0 && <p className="product-detail__savings">Save {price.format(savings)}</p>}
                                </div>

                                <p className="product-detail__stock">
                                    {product.qty > 0 ? `${product.qty} in stock` : 'Out of stock'}
                                </p>

                                <div className="product-detail__actions">
                                    <AddToCartButton
                                        productName={product.productName}
                                        label="Add to cart"
                                        disabled={product.qty <= 0}
                                        isAdding={isAdding}
                                        onClick={this.addProductToCart}
                                    />
                                    <Link to="/cart">View cart</Link>
                                </div>
                                <p className="product-detail__feedback" role="status">{feedback}</p>

                                <div className="product-detail__information">
                                    {product.description && (
                                        <details open>
                                            <summary>About this product</summary>
                                            <p>{product.description}</p>
                                        </details>
                                    )}
                                    {product.rating > 0 && (
                                        <details>
                                            <summary>Product information</summary>
                                            <dl>
                                                <dt>Rating</dt>
                                                <dd>{product.rating}</dd>
                                            </dl>
                                        </details>
                                    )}
                                </div>
                            </section>
                        </div>
                    )}
                </main>
            </>
        );
    }
}
