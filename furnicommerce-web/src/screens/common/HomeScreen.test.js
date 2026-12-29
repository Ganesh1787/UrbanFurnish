import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ApiCustomerService from '../../services/customer/ApiCustomerService';
import HomeScreen from './HomeScreen';

jest.mock('../../components/Navigation', () => ({
    __esModule: true,
    ...jest.requireActual('../../components/Navigation'),
    default: () => null,
}));
jest.mock('../../services/customer/ApiCustomerService', () => ({
    initializeStorefrontCart: jest.fn(),
    fetchAllCategory: jest.fn(),
    fetchProductsForHomePage: jest.fn(),
}));

test('the carousel advances again after a focused slide control loses focus', async () => {
    jest.useFakeTimers();
    ApiCustomerService.fetchAllCategory.mockResolvedValue({ data: { result: [] } });
    ApiCustomerService.fetchProductsForHomePage.mockResolvedValue({ data: { result: [] } });

    try {
        await act(async () => {
            render(<MemoryRouter><HomeScreen /></MemoryRouter>);
        });

        const carousel = within(screen.getByRole('region', { name: 'Furniture collections' }));
        const next = carousel.getByRole('button', { name: 'Next slide' });
        const bedroom = carousel.getByRole('button', { name: 'Bedroom furniture' });
        const dining = carousel.getByRole('button', { name: 'Dining room furniture' });

        expect(carousel.queryByRole('button', { name: /play|pause/i })).not.toBeInTheDocument();
        act(() => jest.advanceTimersByTime(3000));
        expect(bedroom).toHaveAttribute('aria-current', 'true');

        fireEvent.focus(next);
        fireEvent.click(next);
        act(() => jest.advanceTimersByTime(3000));
        expect(dining).toHaveAttribute('aria-current', 'true');

        fireEvent.blur(next);
        act(() => jest.advanceTimersByTime(3000));
        expect(carousel.getByRole('button', { name: 'Furniture for every room' }))
            .toHaveAttribute('aria-current', 'true');
    } finally {
        jest.useRealTimers();
    }
});
