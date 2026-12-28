import React, { Component } from 'react';
import { Link } from 'react-router-dom';
import Navigation from '../../components/Navigation';
import ApiCustomerService from '../../services/customer/ApiCustomerService';
import './HomeScreen.css';

const rooms = {
    home: { label: 'Living room', image: 'Home.jpg', position: 0 },
    bedroom: { label: 'Bedroom', image: 'Bedroom.jpg', position: 1 },
    'kitchen&dining': { label: 'Kitchen & dining', image: 'Kitchen&Dining.jpg', position: 2 },
    kidsroom: { label: 'Kids’ room', image: 'KidsRoom.jpg', position: 3 },
    office: { label: 'Office', image: 'Office.jpg', position: 4 },
    homeart: { label: 'Home decor', image: 'HomeArt.jpg', position: 5 },
};

const money = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
});

const imagePath = (filename) => '/images/' + encodeURIComponent(filename);

class HomeScreen extends Component {
    state = {
        categories: null,
        products: null,
        categoryError: false,
        productError: false,
        addingProduct: null,
        cartFeedback: null,
    };

    componentDidMount() {
        const storage = window.localStorage;
        if (!storage.getItem('cart_size') || !Number.isSafeInteger(Number(storage.getItem('cart_size')))) {
            storage.setItem('cart_size', 0);
        }
        if (!storage.getItem('user_id') || !Number.isSafeInteger(Number(storage.getItem('user_id')))) {
            storage.setItem('user_id', 9999);
        }

        ApiCustomerService.fetchAllCategory()
            .then(({ data }) => {
                if (!Array.isArray(data.result)) throw new Error();
                const categories = data.result.map((category) => ({
                    ...category,
                    ...rooms[category.categoryName.toLowerCase()],
                }));
                categories.sort((first, second) => (first.position ?? 6) - (second.position ?? 6));
                this.setState({ categories });
            })
            .catch(() => this.setState({ categoryError: true }));

        ApiCustomerService.fetchProductsForHomePage()
            .then(({ data }) => {
                if (!Array.isArray(data.result)) throw new Error();
                this.setState({ products: data.result });
            })
            .catch(() => this.setState({ productError: true }));
    }

    async addProductToCart(product) {
        const storage = window.localStorage;
        this.setState({ addingProduct: product.id, cartFeedback: null });

        let message;
        try {
            const { data } = await ApiCustomerService.addProductToCart({
                userId: Number(storage.getItem('user_id')),
                productId: product.id,
            });
            if (data.status !== 'OK' || !data.result || data.result === 'product not added') {
                throw new Error();
            }

            storage.setItem('cart_size', Number(storage.getItem('cart_size')) + 1);
            storage.setItem('addressStatus', false);
            message = 'Added to cart.';
        } catch {
            message = 'Could not add this item to your cart.';
        }

        this.setState({
            addingProduct: null,
            cartFeedback: { productId: product.id, message },
        });
    }

    render() {
        const { categories, products, categoryError, productError, addingProduct, cartFeedback } = this.state;

        return (
            <div className="HomeScreen">
                <Navigation />
                <main className="storefront-home">
                    <div className="storefront-home__content">
                        <section className="storefront-home__hero" aria-labelledby="home-heading">
                            <div className="storefront-home__intro">
                                <h1 id="home-heading">Furniture for every room</h1>
                                <p>Find seating, tables, beds and finishing touches for your home.</p>
                                <a className="storefront-home__primary" href="#shop-by-room">
                                    Shop by room <span aria-hidden="true">↓</span>
                                </a>
                            </div>
                            <img
                                className="storefront-home__hero-image"
                                src="/images/urbanfurnish-living-room.jpg"
                                alt="Sunlit living room with a linen sofa and a walnut coffee table"
                                width="1536"
                                height="1024"
                            />
                        </section>

                        <section id="shop-by-room" className="storefront-home__section" aria-labelledby="room-heading">
                            <h2 id="room-heading">Shop by room</h2>
                            {categoryError && <p role="status">Rooms are temporarily unavailable.</p>}
                            {!categoryError && !categories && <p role="status">Loading rooms…</p>}
                            {categories?.length === 0 && <p>No rooms are available yet.</p>}
                            {categories?.length > 0 && (
                                <ul className="storefront-home__rooms">
                                    {categories.map((category) => (
                                        <li key={category.id}>
                                            <Link
                                                className="storefront-home__room"
                                                to="/product-category"
                                                onClick={() => {
                                                    window.localStorage.setItem('category_id', category.id);
                                                    window.localStorage.setItem('category_name', category.categoryName);
                                                }}
                                            >
                                                <img
                                                    src={imagePath(category.image || category.categoryName + '.jpg')}
                                                    alt=""
                                                    loading="lazy"
                                                />
                                                <span className="storefront-home__room-name">
                                                    {category.label || category.categoryName} <span aria-hidden="true">→</span>
                                                </span>
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </section>

                        <section className="storefront-home__section" aria-labelledby="featured-heading">
                            <h2 id="featured-heading">Featured furniture</h2>
                            {productError && <p role="status">Featured products are temporarily unavailable.</p>}
                            {!productError && !products && <p role="status">Loading featured products…</p>}
                            {products?.length === 0 && <p>No featured products are available yet.</p>}
                            {products?.length > 0 && (
                                <ul className="storefront-home__products">
                                    {products.map((product) => (
                                        <li className="storefront-home__product" key={product.id}>
                                            <Link
                                                className="storefront-home__product-link"
                                                to="/product-details"
                                                onClick={() => window.localStorage.setItem('product_id', product.id)}
                                            >
                                                <img
                                                    src={imagePath(product.productName === 'Blue MDF Wooden Wall Decor Plates'
                                                        ? product.productName + '.jpg.webp'
                                                        : product.productName + '.jpg')}
                                                    alt=""
                                                    loading="lazy"
                                                />
                                                <h3>{product.productName}</h3>
                                            </Link>
                                            <p className="storefront-home__price">
                                                <strong>{money.format(product.finalPrice)}</strong>
                                                {product.price > product.finalPrice && (
                                                    <del>{money.format(product.price)}</del>
                                                )}
                                            </p>
                                            <button
                                                className="storefront-home__add"
                                                type="button"
                                                disabled={addingProduct !== null}
                                                onClick={() => this.addProductToCart(product)}
                                            >
                                                {addingProduct === product.id ? 'Adding…' : 'Add to cart'}
                                            </button>
                                            <div className="storefront-home__feedback" role="status">
                                                {cartFeedback?.productId === product.id && cartFeedback.message}
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </section>
                    </div>
                </main>
            </div>
        );
    }
}

export default HomeScreen;
