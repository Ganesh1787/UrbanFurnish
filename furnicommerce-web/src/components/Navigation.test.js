import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Navigation from './Navigation';
import ApiCustomerService from '../services/customer/ApiCustomerService';

jest.mock('../services/customer/ApiCustomerService', () => ({
    fetchAllCategory: jest.fn(),
}));

function renderNavigation() {
    render(<MemoryRouter><Navigation /></MemoryRouter>);
}

beforeEach(() => {
    localStorage.clear();
    ApiCustomerService.fetchAllCategory.mockReset();
    ApiCustomerService.fetchAllCategory.mockResolvedValue({
        data: { result: [{ id: 2, categoryName: 'Bedroom' }] },
    });
});

test('choosing a category keeps the existing route and selection', async () => {
    renderNavigation();
    await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: 'Categories' }));
    });

    const bedroom = await screen.findByRole('link', { name: 'Bedroom' });
    expect(bedroom).toHaveAttribute('href', '/product-category');
    bedroom.addEventListener('click', (event) => event.preventDefault(), { once: true });
    fireEvent.click(bedroom);
    expect(localStorage.getItem('category_id')).toBe('2');
    expect(localStorage.getItem('category_name')).toBe('Bedroom');
});

test('search submits the query through the existing results page', async () => {
    renderNavigation();
    const search = screen.getByRole('searchbox', { name: 'Search furniture' });
    const form = screen.getByRole('search');
    expect(form).toHaveAttribute('action', '/show-search-product');
    expect(fireEvent.submit(form)).toBe(false);
    expect(localStorage.getItem('searchProductName')).toBeNull();

    fireEvent.change(search, { target: { value: '  oak chair  ' } });
    await act(async () => {
        expect(fireEvent.submit(form)).toBe(true);
    });

    expect(localStorage.getItem('searchProductName')).toBe('oak chair');
});

test.each([
    ['CUSTOMER', '/home', 'Order history', '/myaccount/orderhistory'],
    ['ADMIN', '/adminhome', 'Delivered orders', '/deliveredorderforadmin'],
    ['DELIVERY_BOY', '/deliveryboyhome', 'Delivered orders', '/deliveredorderfordb'],
    ['SUPPLIER', '/supplierhome', 'Product details', '/supplier/showproducts'],
])('%s keeps the right home and account links', async (role, home, label, path) => {
    localStorage.setItem('user_role', role);
    localStorage.setItem('status', 'true');
    renderNavigation();

    expect(screen.getByRole('link', { name: 'UrbanFurnish' })).toHaveAttribute('href', home);
    await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: 'My account' }));
    });
    expect(screen.getByRole('link', { name: label })).toHaveAttribute('href', path);
    expect(screen.getByRole('link', { name: 'Logout' })).toHaveAttribute('href', '/logout');
    if (role === 'CUSTOMER') {
        expect(await screen.findByRole('searchbox', { name: 'Search furniture' })).toBeInTheDocument();
    } else {
        expect(screen.queryByRole('searchbox')).toBeNull();
    }
});
