import React, { Component } from 'react';
import Dropdown from 'react-bootstrap/Dropdown';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
    faBars, faBed, faChair, faChild, faCouch, faPaintBrush,
    faSearch, faShoppingCart, faUser, faUtensils,
} from '@fortawesome/free-solid-svg-icons';
import ApiCustomerService from '../services/customer/ApiCustomerService';
import './Navigation.css';
import SiteHistoryControls from './SiteHistory';

export const storefrontRooms = {
    home: { label: 'Living room', image: 'urbanfurnish-living-room.jpg', banner: 'urbanfurnish-living-room.jpg', icon: faCouch, position: 0 },
    bedroom: { label: 'Bedroom', image: 'Bedroom.jpg', banner: 'urbanfurnish-bedroom.jpg', icon: faBed, position: 1 },
    'kitchen&dining': { label: 'Kitchen & dining', image: 'Kitchen&Dining.jpg', banner: 'urbanfurnish-dining-room.jpg', icon: faUtensils, position: 2 },
    kidsroom: { label: 'Kids’ room', image: 'KidsRoom.jpg', icon: faChild, position: 3 },
    office: { label: 'Office', image: 'Office.jpg', icon: faChair, position: 4 },
    homeart: { label: 'Home decor', image: 'HomeArt.jpg', icon: faPaintBrush, position: 5 },
};

export function rememberCategory(category) {
    window.localStorage.setItem('category_id', category.id);
    window.localStorage.setItem('category_name', category.categoryName);
}

const homePaths = {
    ADMIN: '/adminhome',
    DELIVERY_BOY: '/deliveryboyhome',
    SUPPLIER: '/supplierhome',
};

const accountLinks = [
    ['Profile', '/myaccount/profile'],
    ['Edit profile', '/myaccount/editprofile'],
    ['Change password', '/myaccount/change-password'],
];

const roleLinks = {
    CUSTOMER: [
        ['Change address', '/myaccount/changeaddress'],
        ['Order history', '/myaccount/orderhistory'],
    ],
    ADMIN: [
        ['Pending orders', '/pendingorderforadmin'],
        ['Delivered orders', '/deliveredorderforadmin'],
        ['Show supplier', '/showsupplier'],
        ['Show delivery boy', '/showdeliveryboy'],
    ],
    DELIVERY_BOY: [
        ['Pending orders', '/pendingorderfordb'],
        ['Delivered orders', '/deliveredorderfordb'],
    ],
    SUPPLIER: [
        ['Change address', '/myaccount/changeaddress'],
        ['Add product', '/addproduct'],
        ['Product details', '/supplier/showproducts'],
    ],
};

class Navigation extends Component {
    state = { categories: null, categoryError: false, searchProduct: '' };

    componentDidMount() {
        this.mounted = true;
        if (this.props.categories === undefined && !homePaths[window.localStorage.getItem('user_role')]) {
            this.reloadCategoryList();
        }
    }

    componentWillUnmount() {
        this.mounted = false;
    }

    reloadCategoryList() {
        ApiCustomerService.fetchAllCategory()
            .then(({ data }) => {
                if (!Array.isArray(data.result)) throw new Error('Invalid category list');
                if (this.mounted) this.setState({ categories: data.result });
            })
            .catch(() => {
                if (this.mounted) this.setState({ categoryError: true });
            });
    }

    searchProductByName = (event) => {
        const searchProduct = this.state.searchProduct.trim();
        if (!searchProduct) {
            event.preventDefault();
            return;
        }
        window.localStorage.setItem('searchProductName', searchProduct);
    };

    render() {
        const { categories = this.state.categories, categoryError = this.state.categoryError } = this.props;
        const { searchProduct } = this.state;
        const storage = window.localStorage;
        const role = storage.getItem('user_role');
        const signedIn = storage.getItem('status') === 'true';
        const homePath = homePaths[role] || '/home';
        const isStorefront = !homePaths[role];
        const cartSize = storage.getItem('cart_size') || '0';

        return (
            <header className="Homepage site-header">
                <nav className="site-nav" aria-label="Main navigation">
                    <div className="site-nav__links">
                        <SiteHistoryControls />
                        <Link className="site-nav__control site-nav__home" to={homePath}>Home</Link>
                        {isStorefront && (
                            <Dropdown className="site-nav__dropdown">
                                <Dropdown.Toggle id="site-categories" variant="site-nav" className="site-nav__control" aria-label="Categories">
                                    <FontAwesomeIcon className="site-nav__category-icon" icon={faBars} aria-hidden="true" />
                                    <span className="site-nav__label">Categories</span>
                                </Dropdown.Toggle>
                                <Dropdown.Menu>
                                    {categories?.map((category) => (
                                        <Dropdown.Item
                                            key={category.id}
                                            href="/product-category"
                                            onClick={() => rememberCategory(category)}
                                        >
                                            {category.categoryName}
                                        </Dropdown.Item>
                                    ))}
                                    {categoryError && <Dropdown.ItemText>Categories are unavailable.</Dropdown.ItemText>}
                                    {!categoryError && !categories && <Dropdown.ItemText>Loading categories…</Dropdown.ItemText>}
                                    {categories?.length === 0 && <Dropdown.ItemText>No categories available.</Dropdown.ItemText>}
                                </Dropdown.Menu>
                            </Dropdown>
                        )}
                    </div>

                    <Link className="site-nav__brand" to={homePath}>UrbanFurnish</Link>

                    <div className="site-nav__tools">
                        {isStorefront && (
                            <form
                                className="site-nav__search"
                                role="search"
                                action="/show-search-product"
                                onSubmit={this.searchProductByName}
                            >
                                <input
                                    type="search"
                                    aria-label="Search furniture"
                                    placeholder="Search furniture"
                                    value={searchProduct}
                                    onChange={(event) => this.setState({ searchProduct: event.target.value })}
                                />
                                <button type="submit" aria-label="Search">
                                    <FontAwesomeIcon icon={faSearch} aria-hidden="true" />
                                </button>
                            </form>
                        )}

                        <div className="site-nav__actions">
                            {isStorefront && (
                                <Link className="site-nav__control site-nav__cart" to="/cart" aria-label={`Cart (${cartSize})`}>
                                    <FontAwesomeIcon icon={faShoppingCart} aria-hidden="true" />
                                    <span className="site-nav__count" aria-hidden="true">{cartSize}</span>
                                </Link>
                            )}
                            {signedIn ? (
                                <Dropdown className="site-nav__dropdown" alignRight>
                                    <Dropdown.Toggle id="site-account" variant="site-nav" className="site-nav__control" aria-label="My account">
                                        <FontAwesomeIcon icon={faUser} aria-hidden="true" />
                                        <span className="site-nav__label">My account</span>
                                    </Dropdown.Toggle>
                                    <Dropdown.Menu>
                                        {[...accountLinks, ...(roleLinks[role] || [])].map(([label, path]) => (
                                            <Dropdown.Item key={path} as={Link} to={path}>{label}</Dropdown.Item>
                                        ))}
                                        <Dropdown.Divider />
                                        <Dropdown.Item as={Link} to="/logout">Logout</Dropdown.Item>
                                    </Dropdown.Menu>
                                </Dropdown>
                            ) : (
                                <Link className="site-nav__control" to="/login" aria-label="Login">
                                    <FontAwesomeIcon icon={faUser} aria-hidden="true" />
                                    <span className="site-nav__label">Login</span>
                                </Link>
                            )}
                        </div>
                    </div>
                </nav>
                <br />
            </header>
        );
    }
}

export default Navigation;
