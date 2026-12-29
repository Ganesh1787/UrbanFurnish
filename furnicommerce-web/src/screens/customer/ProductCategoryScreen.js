import React, { Component } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Link } from 'react-router-dom';
import AddToCartButton from '../../components/AddToCartButton';
import Navigation, { rememberCategory, storefrontRooms } from '../../components/Navigation';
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
    requestNumber = 0;

    state = {
        category: {
            id: Number(window.localStorage.getItem('category_id')),
            categoryName: window.localStorage.getItem('category_name') || 'Furniture',
        },
        categories: null,
        categoryError: false,
        sort: 'default',
        products: [],
        status: 'loading',
        filtersOpen: !window.matchMedia?.('(max-width: 49rem)').matches,
        maxPrice: '',
        discountedOnly: false,
        addingProduct: null,
        cartFeedback: null,
    };

    componentDidMount() {
        this.mounted = true;
        ApiCustomerService.initializeStorefrontCart();
        const { category } = this.state;
        if (Number.isSafeInteger(category.id) && category.id > 0) {
            this.loadProducts('default', category.id);
        } else {
            this.setState({ status: 'no-category' });
        }

        ApiCustomerService.fetchAllCategory()
            .then(({ data }) => {
                if (!Array.isArray(data.result)) throw new Error('Invalid category list');
                if (!this.mounted) return;
                this.setState({ categories: data.result });
                if (!category.id && data.result.length > 0) this.selectCategory(data.result[0]);
            })
            .catch(() => {
                if (this.mounted) this.setState({ categoryError: true });
            });
    }

    componentWillUnmount() {
        this.mounted = false;
        this.requestNumber += 1;
    }

    selectCategory(category) {
        rememberCategory(category);
        this.setState({ category, maxPrice: '', discountedOnly: false });
        this.loadProducts(this.state.sort, Number(category.id));
    }

    async loadProducts(sort, categoryId = Number(this.state.category.id)) {
        const requestNumber = ++this.requestNumber;
        this.setState({ sort, status: 'loading' });
        try {
            const { data } = await ApiCustomerService[sorts[sort].method](categoryId);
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

    renderProduct = (product) => {
        const { addingProduct, cartFeedback } = this.state;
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
    };

    render() {
        const {
            category, categories, categoryError, sort, products, status,
            filtersOpen, maxPrice, discountedOnly,
        } = this.state;
        const room = storefrontRooms[category.categoryName.toLowerCase()];
        const title = room?.label || category.categoryName
            .replace(/([a-z])([A-Z])/g, '$1 $2')
            .replace(/\s*&\s*/g, ' & ')
            .replace(/^./, (letter) => letter.toUpperCase());
        const banner = room?.banner || room?.image;
        const visibleProducts = products.filter((product) => (
            (maxPrice === '' || product.finalPrice <= Number(maxPrice))
            && (!discountedOnly || product.price > product.finalPrice)
        ));
        const hasFilters = maxPrice !== '' || discountedOnly;

        return (
            <>
                <Navigation categories={categories} categoryError={categoryError} />
                <main className="catalog">
                    {categories?.length > 0 && (
                        <nav className="catalog__rooms" aria-label="Furniture categories">
                            <ul>
                                {categories.map((option) => {
                                    const detail = storefrontRooms[option.categoryName.toLowerCase()];
                                    const selected = Number(option.id) === Number(category.id);
                                    return (
                                        <li key={option.id}>
                                            <button
                                                type="button"
                                                aria-pressed={selected}
                                                onClick={() => !selected && this.selectCategory(option)}
                                            >
                                                {detail?.icon && <FontAwesomeIcon icon={detail.icon} aria-hidden="true" />}
                                                {detail?.label || option.categoryName}
                                            </button>
                                        </li>
                                    );
                                })}
                            </ul>
                        </nav>
                    )}
                    <header className={`catalog__header${room?.banner ? ' catalog__header--panorama' : ''}`}>
                        {banner && <img src={'/images/' + encodeURIComponent(banner)} alt="" />}
                        <div className="catalog__heading">
                            <a className="catalog__back" href="/home#shop-by-room">
                                <span aria-hidden="true">←</span> Shop by room
                            </a>
                            <h1>{title}</h1>
                        </div>
                    </header>

                    {status === 'no-category' ? (
                        <p className="catalog__notice">Choose a room to see its furniture.</p>
                    ) : (
                        <>
                            <div className="catalog__toolbar">
                                <button
                                    type="button"
                                    aria-expanded={filtersOpen}
                                    aria-controls="catalog-filters"
                                    onClick={() => this.setState(({ filtersOpen }) => ({ filtersOpen: !filtersOpen }))}
                                >
                                    {filtersOpen ? 'Hide filters' : 'Show filters'}
                                </button>
                                <p role="status">
                                    {status === 'loading' ? 'Loading products…' : status === 'ready' && (
                                        `${visibleProducts.length} ${visibleProducts.length === 1 ? 'product' : 'products'}`
                                    )}
                                </p>
                            </div>
                            <div className={`catalog__layout${filtersOpen ? ' catalog__layout--filtered' : ''}`}>
                                <aside id="catalog-filters" className="catalog__filters" aria-label="Sort and filter products" hidden={!filtersOpen}>
                                    <label className="catalog__filter-field">
                                        Sort by
                                        <select value={sort} onChange={(event) => this.loadProducts(event.target.value)}>
                                            {Object.entries(sorts).map(([key, option]) => (
                                                <option key={key} value={key}>{option.label}</option>
                                            ))}
                                        </select>
                                    </label>
                                    <label className="catalog__filter-field">
                                        Max price (₹)
                                        <input
                                            type="number"
                                            min="0"
                                            step="1"
                                            placeholder="Any price"
                                            value={maxPrice}
                                            onChange={(event) => this.setState({ maxPrice: event.target.value })}
                                        />
                                    </label>
                                    <label className="catalog__discount">
                                        <input
                                            type="checkbox"
                                            checked={discountedOnly}
                                            onChange={(event) => this.setState({ discountedOnly: event.target.checked })}
                                        />
                                        On offer
                                    </label>
                                    {hasFilters && (
                                        <button
                                            className="catalog__clear"
                                            type="button"
                                            onClick={() => this.setState({ maxPrice: '', discountedOnly: false })}
                                        >
                                            Clear filters
                                        </button>
                                    )}
                                </aside>
                                <section className="catalog__results" aria-label="Products" aria-busy={status === 'loading'}>
                                    {status === 'error' && (
                                        <div className="catalog__notice" role="alert">
                                            <p>Could not load products.</p>
                                            <button type="button" onClick={() => this.loadProducts(sort)}>Try again</button>
                                        </div>
                                    )}
                                    {status === 'ready' && visibleProducts.length === 0 && (
                                        <p className="catalog__notice">
                                            {hasFilters ? 'No products match these filters.' : 'No furniture is available in this category right now.'}
                                        </p>
                                    )}
                                    {status === 'ready' && visibleProducts.length > 0 && (
                                        <ul className="catalog__grid">
                                            {visibleProducts.map(this.renderProduct)}
                                        </ul>
                                    )}
                                </section>
                            </div>
                        </>
                    )}
                </main>
            </>
        );
    }
}
