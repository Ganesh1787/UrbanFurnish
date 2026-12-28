import React, { Component } from 'react';
import { faArrowLeft, faArrowRight } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Carousel from 'react-bootstrap/Carousel';
import { Link } from 'react-router-dom';
import AddToCartButton from '../../components/AddToCartButton';
import Navigation from '../../components/Navigation';
import ApiCustomerService from '../../services/customer/ApiCustomerService';
import './HomeScreen.css';

const rooms = {
    home: { label: 'Living room', image: 'urbanfurnish-living-room.jpg', position: 0 },
    bedroom: { label: 'Bedroom', image: 'Bedroom.jpg', position: 1 },
    'kitchen&dining': { label: 'Kitchen & dining', image: 'Kitchen&Dining.jpg', position: 2 },
    kidsroom: { label: 'Kids’ room', image: 'KidsRoom.jpg', position: 3 },
    office: { label: 'Office', image: 'Office.jpg', position: 4 },
    homeart: { label: 'Home decor', image: 'HomeArt.jpg', position: 5 },
};

const banners = [
    { title: 'Furniture for every room', image: 'urbanfurnish-living-room.jpg' },
    { title: 'Bedroom furniture', image: 'urbanfurnish-bedroom.jpg', category: 'bedroom' },
    { title: 'Dining room furniture', image: 'urbanfurnish-dining-room.jpg', category: 'kitchen&dining' },
];

const money = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
});

const imagePath = (filename) => '/images/' + encodeURIComponent(filename);

class HomeScreen extends Component {
    featuredList = React.createRef();

    state = {
        activeBanner: 0,
        rotateBanners: !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
        categories: null,
        products: null,
        categoryError: false,
        productError: false,
        addingProduct: null,
        cartFeedback: null,
        canScrollFeaturedBack: false,
        canScrollFeaturedForward: false,
    };

    selectCategory(category) {
        window.localStorage.setItem('category_id', category.id);
        window.localStorage.setItem('category_name', category.categoryName);
    }

    moveBanner = (step) => {
        this.setState(({ activeBanner }) => ({
            activeBanner: (activeBanner + step + banners.length) % banners.length,
            rotateBanners: false,
        }));
    };

    updateFeaturedControls = () => {
        const list = this.featuredList.current;
        const canScrollFeaturedBack = list.scrollLeft > 1;
        const canScrollFeaturedForward = list.scrollWidth - list.clientWidth - list.scrollLeft > 1;
        this.setState((state) => (
            state.canScrollFeaturedBack === canScrollFeaturedBack
            && state.canScrollFeaturedForward === canScrollFeaturedForward
                ? null
                : { canScrollFeaturedBack, canScrollFeaturedForward }
        ));
    };

    scrollFeatured(direction) {
        const list = this.featuredList.current;
        const [first, second] = list.children;
        const step = second.offsetLeft - first.offsetLeft;
        const cardsPerPage = Math.max(1, Math.floor((list.clientWidth + step - first.offsetWidth + 1) / step));
        list.scrollBy({ left: direction * step * cardsPerPage });
    }

    componentDidMount() {
        if (window.ResizeObserver) {
            this.featuredResizeObserver = new ResizeObserver(this.updateFeaturedControls);
            this.featuredResizeObserver.observe(this.featuredList.current);
        }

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
                this.setState({ products: data.result }, this.updateFeaturedControls);
            })
            .catch(() => this.setState({ productError: true }));
    }

    componentWillUnmount() {
        this.featuredResizeObserver?.disconnect();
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
        const {
            activeBanner, rotateBanners, categories, products,
            categoryError, productError, addingProduct, cartFeedback,
            canScrollFeaturedBack, canScrollFeaturedForward,
        } = this.state;
        const offers = (products || [])
            .filter((product) => product.price > product.finalPrice && product.finalPrice > 0)
            .sort((first, second) => (second.price - second.finalPrice) - (first.price - first.finalPrice))
            .slice(0, 3);

        return (
            <div className="HomeScreen">
                <Navigation />
                <main className="storefront-home">
                    <h1 className="visually-hidden">UrbanFurnish</h1>
                    <section
                        className="storefront-home__hero"
                        aria-label="Furniture collections"
                        aria-roledescription="carousel"
                        onFocus={(event) => {
                            if (event.target.matches(':focus-visible')
                                && !event.currentTarget.contains(event.relatedTarget)) {
                                this.setState({ rotateBanners: false });
                            }
                        }}
                    >
                        <Carousel
                            activeIndex={activeBanner}
                            onSelect={(index, event) => this.setState(event
                                ? { activeBanner: index, rotateBanners: false }
                                : { activeBanner: index })}
                            interval={rotateBanners ? 3000 : null}
                            controls={false}
                            indicators={false}
                            slide={false}
                            aria-live={rotateBanners ? 'off' : 'polite'}
                        >
                            {banners.map((banner) => {
                                const category = categories?.find(
                                    (room) => room.categoryName.toLowerCase() === banner.category
                                );

                                return (
                                    <Carousel.Item key={banner.image}>
                                        <img className="storefront-home__hero-image" src={imagePath(banner.image)} alt="" />
                                        <div className="storefront-home__banner-copy">
                                            <h2>{banner.title}</h2>
                                            {category ? (
                                                <Link
                                                    className="storefront-home__primary"
                                                    to="/product-category"
                                                    onClick={() => this.selectCategory(category)}
                                                >
                                                    Shop {category.label.toLowerCase()} <span aria-hidden="true">→</span>
                                                </Link>
                                            ) : (
                                                <a className="storefront-home__primary" href="#shop-by-room">
                                                    Shop by room <span aria-hidden="true">↓</span>
                                                </a>
                                            )}
                                        </div>
                                    </Carousel.Item>
                                );
                            })}
                        </Carousel>
                        <button
                            className="storefront-home__arrow storefront-home__arrow--previous"
                            type="button"
                            onClick={() => this.moveBanner(-1)}
                            aria-label="Previous slide"
                        >
                            <FontAwesomeIcon icon={faArrowLeft} aria-hidden="true" />
                        </button>
                        <button
                            className="storefront-home__arrow storefront-home__arrow--next"
                            type="button"
                            onClick={() => this.moveBanner(1)}
                            aria-label="Next slide"
                        >
                            <FontAwesomeIcon icon={faArrowRight} aria-hidden="true" />
                        </button>
                        <div className="storefront-home__carousel-controls">
                            {banners.map((banner, index) => (
                                <button
                                    className="storefront-home__slide-dot"
                                    type="button"
                                    key={banner.image}
                                    aria-label={banner.title}
                                    aria-current={index === activeBanner ? 'true' : undefined}
                                    onClick={() => this.setState({ activeBanner: index, rotateBanners: false })}
                                />
                            ))}
                            <button
                                className="storefront-home__rotation"
                                type="button"
                                onClick={() => this.setState(({ rotateBanners }) => ({ rotateBanners: !rotateBanners }))}
                            >
                                {rotateBanners ? 'Pause' : 'Play'}
                            </button>
                        </div>
                    </section>
                    <div className="storefront-home__content">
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
                                                onClick={() => this.selectCategory(category)}
                                            >
                                                <img
                                                    src={imagePath(category.image || category.categoryName + '.jpg')}
                                                    alt=""
                                                    loading="lazy"
                                                />
                                                <span className="storefront-home__room-name">
                                                    {category.label || category.categoryName}
                                                    <FontAwesomeIcon icon={faArrowRight} aria-hidden="true" />
                                                </span>
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </section>

                        {offers.length > 0 && (
                            <section className="storefront-home__section" aria-labelledby="offers-heading">
                                <h2 id="offers-heading">Offers &amp; discounts</h2>
                                <ul className="storefront-home__offers">
                                    {offers.map((product) => (
                                        <li key={product.id}>
                                            <Link
                                                className="storefront-home__offer"
                                                to="/product-details"
                                                onClick={() => window.localStorage.setItem('product_id', product.id)}
                                            >
                                                <div className="storefront-home__offer-detail">
                                                    <strong>Save {money.format(product.price - product.finalPrice)}</strong>
                                                    <h3>{product.productName}</h3>
                                                    <p>
                                                        {money.format(product.finalPrice)} <del>{money.format(product.price)}</del>
                                                    </p>
                                                </div>
                                                <span className="storefront-home__offer-action">
                                                    View offer <FontAwesomeIcon icon={faArrowRight} aria-hidden="true" />
                                                </span>
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </section>
                        )}

                        <section className="storefront-home__section" aria-labelledby="featured-heading">
                            <div className="storefront-home__featured-heading">
                                <h2 id="featured-heading">Featured furniture</h2>
                                {(canScrollFeaturedBack || canScrollFeaturedForward) && (
                                    <div className="storefront-home__featured-controls">
                                        <button
                                            type="button"
                                            aria-label="Previous featured products"
                                            aria-controls="featured-products"
                                            disabled={!canScrollFeaturedBack}
                                            onClick={() => this.scrollFeatured(-1)}
                                        >
                                            <FontAwesomeIcon icon={faArrowLeft} aria-hidden="true" />
                                        </button>
                                        <button
                                            type="button"
                                            aria-label="Next featured products"
                                            aria-controls="featured-products"
                                            disabled={!canScrollFeaturedForward}
                                            onClick={() => this.scrollFeatured(1)}
                                        >
                                            <FontAwesomeIcon icon={faArrowRight} aria-hidden="true" />
                                        </button>
                                    </div>
                                )}
                            </div>
                            {productError && <p role="status">Featured products are temporarily unavailable.</p>}
                            {!productError && !products && <p role="status">Loading featured products…</p>}
                            {products?.length === 0 && <p>No featured products are available yet.</p>}
                            <ul
                                id="featured-products"
                                className="storefront-home__products"
                                ref={this.featuredList}
                                onScroll={this.updateFeaturedControls}
                            >
                                {products?.map((product) => {
                                    const savings = product.price - product.finalPrice;

                                    return (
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
                                            <div className="storefront-home__purchase">
                                                <div>
                                                    <p className="storefront-home__price">
                                                        <strong className={savings > 0 ? 'storefront-home__sale-price' : undefined}>
                                                            {money.format(product.finalPrice)}
                                                        </strong>
                                                        {savings > 0 && (
                                                            <del>{money.format(product.price)}</del>
                                                        )}
                                                    </p>
                                                    {savings > 0 && (
                                                        <p className="storefront-home__savings">Save {money.format(savings)}</p>
                                                    )}
                                                </div>
                                                <AddToCartButton
                                                    productName={product.productName}
                                                    disabled={addingProduct !== null}
                                                    isAdding={addingProduct === product.id}
                                                    onClick={() => this.addProductToCart(product)}
                                                />
                                            </div>
                                            <div className="storefront-home__feedback" role="status">
                                                {cartFeedback?.productId === product.id && cartFeedback.message}
                                            </div>
                                        </li>
                                    );
                                })}
                            </ul>
                        </section>
                    </div>
                </main>
            </div>
        );
    }
}

export default HomeScreen;
