import { act, fireEvent, render, screen } from '@testing-library/react';
import { createMemoryHistory } from 'history';
import { Link, Route, Router, Switch } from 'react-router-dom';
import ApiCustomerService, { rememberUser } from '../services/customer/ApiCustomerService';
import LogoutScreen from '../screens/common/LogoutScreen';
import AdminRoute from './AdminRoute';

jest.mock('../services/customer/ApiCustomerService', () => ({
    __esModule: true,
    ...jest.requireActual('../services/customer/ApiCustomerService'),
    default: { getSession: jest.fn(), logout: jest.fn() },
}));

const admin = { id: 42, firstName: 'Store', lastName: 'Admin', email: 'admin@example.invalid', role: 'ADMIN' };

function mountAdmin(initialPath = '/adminhome') {
    const history = createMemoryHistory({ initialEntries: [initialPath] });
    const adminScreen = jest.fn(() => <Link to="/logout">Sign out</Link>);
    render(
        <Router history={history}>
            <Switch>
                <AdminRoute path="/adminhome" component={adminScreen} />
                <Route path="/login"><h1>Sign in</h1></Route>
                <Route path="/logout" component={LogoutScreen} />
                <Route path="/home"><h1>Storefront</h1></Route>
            </Switch>
        </Router>
    );
    return { history, adminScreen };
}

beforeEach(() => {
    window.localStorage.clear();
    jest.resetAllMocks();
});

test('direct admin URL after logout goes to sign-in without rendering the admin screen', async () => {
    const { history, adminScreen } = mountAdmin();
    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
    expect(history.location.pathname).toBe('/login');
    expect(adminScreen).not.toHaveBeenCalled();
});

test('browser Back after logout cannot reopen the admin screen', async () => {
    rememberUser(admin);
    ApiCustomerService.getSession.mockResolvedValue({ data: { result: admin } });
    ApiCustomerService.logout.mockResolvedValue({ status: 204 });
    const { history, adminScreen } = mountAdmin();

    fireEvent.click(await screen.findByRole('link', { name: 'Sign out' }));
    await screen.findByRole('heading', { name: 'Storefront' });
    adminScreen.mockClear();

    act(() => history.goBack());
    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
    expect(history.location.pathname).toBe('/login');
    expect(adminScreen).not.toHaveBeenCalled();
});

test('a cached admin flag cannot grant access after the server session expires', async () => {
    rememberUser(admin);
    ApiCustomerService.getSession.mockRejectedValue({ response: { status: 401 } });
    const { adminScreen } = mountAdmin();

    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
    expect(adminScreen).not.toHaveBeenCalled();
    expect(window.localStorage.getItem('status')).toBeNull();
});

test('a signed-in customer cannot mount an administrator screen', async () => {
    rememberUser(admin);
    ApiCustomerService.getSession.mockResolvedValue({ data: { result: { ...admin, role: 'CUSTOMER' } } });
    const { adminScreen } = mountAdmin();

    expect(await screen.findByRole('heading', { name: 'Storefront' })).toBeInTheDocument();
    expect(adminScreen).not.toHaveBeenCalled();
});
