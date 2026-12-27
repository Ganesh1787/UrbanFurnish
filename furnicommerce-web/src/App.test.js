import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route } from 'react-router-dom';
import LoginScreen from './screens/common/LoginScreen';
import ApiCustomerService from './services/customer/ApiCustomerService';

jest.mock('./components/Navigation', () => () => null);
jest.mock('./services/customer/ApiCustomerService', () => ({
  __esModule: true,
  ...jest.requireActual('./services/customer/ApiCustomerService'),
  default: {
    fetchUserByLoginrequest: jest.fn(),
  },
}));

beforeEach(() => {
  window.localStorage.clear();
  jest.clearAllMocks();
});

function submitLogin() {
  render(
    <MemoryRouter initialEntries={['/login']}>
      <Route path="/login" component={LoginScreen} />
      <Route path="/adminhome"><p>Admin dashboard</p></Route>
    </MemoryRouter>
  );
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'admin@example.org' } });
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'sample password ' } });
  fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));
}

test('email and password sign-in routes to the account dashboard', async () => {
  ApiCustomerService.fetchUserByLoginrequest.mockResolvedValue({
    data: { result: { id: 3, role: 'ADMIN', firstName: 'Store', lastName: 'Admin', email: 'admin@example.org' } },
  });
  submitLogin();

  expect(await screen.findByText('Admin dashboard')).toBeInTheDocument();
  expect(ApiCustomerService.fetchUserByLoginrequest).toHaveBeenCalledWith({
    email: 'admin@example.org', password: 'sample password ',
  });
  expect(window.localStorage.getItem('user_role')).toBe('ADMIN');
});

test('invalid credentials display an error without saving a signed-in user', async () => {
  ApiCustomerService.fetchUserByLoginrequest.mockRejectedValue({ response: { status: 401 } });
  submitLogin();

  expect(await screen.findByRole('alert')).toHaveTextContent('Email or password is incorrect.');
  expect(window.localStorage.getItem('status')).toBeNull();
});
