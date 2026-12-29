import React, { Component } from 'react';
import { Link } from 'react-router-dom';
import AddToCartButton from '../../components/AddToCartButton';
import Navigation from '../../components/Navigation';
import ApiCustomerService from '../../services/customer/ApiCustomerService';

const sorts = {
    default: { label: 'Default order', method: 'fetchProductsByCategoryId' },
    low: { label: 'Price: low to high', method: 'sortProductsByLowToHigh' },
    high: { label: 'Price: high to low', method: 'sortProductsByHighToLow' },
};

const price = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
});

export default class ProductCategoryScreen extends Component {
    categoryId = Number(window.localStorage.getItem('category_id'));
    categoryName = window.localStorage.getItem('category_name') || 'Furniture';
    requestNumber = 0;

    state = {
        sort: 'default',
        products: [],
        status: 'loading',
        addingProduct: null,
        cartFeedback: null,
    };

    componentDidMount() {
        this.mounted = true;
        ApiCustomerService.initializeStorefrontCart();
        if (Number.isSafeInteger(this.categoryId) && this.categoryId > 0) {
            this.loadProducts('default');
        } else {
            this.setState({ status: 'no-category' });
        }
    }

    componentWillUnmount() {
        this.mounted = false;
        this.requestNumber += 1;
    }

    async loadProducts(sort) {
        const requestNumber = ++this.requestNumber;
        this.setState({ sort, status: 'loading' });
        try {
            const { data } = await ApiCustomerService[sorts[sort].method](this.categoryId);
            if (!Array.isArray(data.result)) throw new Error('Invalid product list');
            if (requestNumber === this.requestNumber) {
                this.setState({ products: data.result, status: 'ready' });
            }
        } catch {
            if (requestNumber === this.requestNumber) this.setState({ status: 'error' });
        }
    }

    async addProductToCart(product) {
        if (this.state.addingProduct !== null) return;
        this.setState({ addingProduct: product.id, cartFeedback: null });

        let message;
        try {
            await ApiCustomerService.addProductToStorefrontCart(product.id);
            message = 'Added to cart.';
        } catch {
            message = 'Could not add this item to your cart.';
        }

        if (this.mounted) {
            this.setState({ addingProduct: null, cartFeedback: { productId: product.id, message } });
        }
    }

    render() {
        const { sort, products, status, addingProduct, cartFeedback } = this.state;
        const title = this.categoryName === 'Home' ? 'Living room' : this.categoryName
            .replace(/([a-z])([A-Z])/g, '$1 $2')
            .replace(/\s*&\s*/g, ' & ')
            .replace(/^./, (letter) => letter.toUpperCase());

        return (
            <>
                <Navigation />
                <main className="catalog">
                    <header className="catalog__header">
                        <a className="catalog__back" href="/home#shop-by-room">
                            <span aria-hidden="true">←</span> Shop by room
                        </a>
                        <h1>{title}</h1>
                    </header>

                    {status === 'no-category' ? (
                        <p className="catalog__notice">Choose a room to see its furniture.</p>
                    ) : (
                        <>
                            <div className="catalog__toolbar">
                                <p role="status">
                                    {status === 'loading' ? 'Loading products…' : status === 'ready' && (
                                        `${products.length} ${products.length === 1 ? 'product' : 'products'}`
                                    )}
                                </p>
                                <label className="catalog__sort">
                                    Sort by
                                    <select value={sort} onChange={(event) => this.loadProducts(event.target.value)}>
                                        {Object.entries(sorts).map(([key, option]) => (
                                            <option key={key} value={key}>{option.label}</option>
                                        ))}
                                    </select>
                                </label>
                            </div>

                            {status === 'error' && (
                                <div className="catalog__notice" role="alert">
                                    <p>Could not load products.</p>
                                    <button type="button" onClick={() => this.loadProducts(sort)}>Try again</button>
                                </div>
                            )}
                            {status === 'ready' && products.length === 0 && (
                                <p className="catalog__notice">No furniture is available in this category right now.</p>
                            )}
                            {status === 'ready' && products.length > 0 && (
                                <ul className="catalog__grid">
                                    {products.map((product) => {
                                        const savings = product.price - product.finalPrice;
                                        return (
                                            <li className="catalog__product" key={product.id}>
                                                <Link
                                                    className="catalog__product-link"
                                                    to="/product-details"
                                                    onClick={() => window.localStorage.setItem('product_id', product.id)}
                                                >
                                                    <div className="catalog__image">
                                                        <img
                                                            src={'/images/' + encodeURIComponent(product.productName) + '.jpg'}
                                                            alt=""
                                                            loading="lazy"
                                                            onError={(event) => {
                                                                const image = event.currentTarget;
                                                                if (image.src.endsWith('.jpg')) image.src += '.webp';
                                                                else image.hidden = true;
                                                            }}
                                                        />
                                                    </div>
                                                    <h2>{product.productName}</h2>
                                                </Link>
                                                <div className="catalog__purchase">
                                                    <p className="catalog__price">
                                                        <strong>{price.format(product.finalPrice)}</strong>
                                                        {savings > 0 && <del>{price.format(product.price)}</del>}
                                                    </p>
                                                    <AddToCartButton
                                                        productName={product.productName}
                                                        disabled={addingProduct !== null}
                                                        isAdding={addingProduct === product.id}
                                                        onClick={() => this.addProductToCart(product)}
                                                    />
                                                    {savings > 0 && (
                                                        <p className="catalog__savings">Save {price.format(savings)}</p>
                                                    )}
                                                </div>
                                                <p className="catalog__feedback" role="status">
                                                    {cartFeedback?.productId === product.id && cartFeedback.message}
                                                </p>
                                            </li>
                                        );
                                    })}
                                </ul>
                            )}
                        </>
                    )}
                </main>
            </>
        );
    }
}
