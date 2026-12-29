import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route } from 'react-router-dom';
import LoginScreen from './screens/common/LoginScreen';
import EditProfileScreen from './screens/common/EditProfileScreen';
import ShowSupplierList from './screens/admin/ShowSupplierList';
import ProductCategoryScreen from './screens/customer/ProductCategoryScreen';
import ProductDetailsScreen from './screens/customer/ProductDetailsScreen';
import CartScreen from './screens/customer/CartScreen';
import OrderAddressScreen from './screens/customer/OrderAddressScreen';
import PaymentScreen from './screens/customer/PaymentScreen';
import CreateAccountScreen from './screens/customer/CreateAccountScreen';
import ApiCustomerService from './services/customer/ApiCustomerService';

jest.mock('emailjs-com', () => ({ send: jest.fn().mockResolvedValue({}) }));
jest.mock('./components/Navigation', () => ({
  __esModule: true,
  ...jest.requireActual('./components/Navigation'),
  default: () => null,
}));
jest.mock('./services/customer/ApiCustomerService', () => ({
  __esModule: true,
  ...jest.requireActual('./services/customer/ApiCustomerService'),
  default: {
    fetchUserByLoginrequest: jest.fn(),
    fetchSupplierList: jest.fn(),
    editUser: jest.fn(),
    initializeStorefrontCart: jest.fn(),
    fetchAllCategory: jest.fn(),
    fetchProductsByCategoryId: jest.fn(),
    fetchProductsById: jest.fn(),
    sortProductsByLowToHigh: jest.fn(),
    addProductToStorefrontCart: jest.fn(),
    getCartByUserId: jest.fn(),
    getTAmtUserId: jest.fn(),
    getSAmtByUserId: jest.fn(),
    deleteCartByUserId: jest.fn(),
    addOrderAddress: jest.fn(),
    addorders: jest.fn(),
    addDetails: jest.fn(),
    addpaymentDetails: jest.fn(),
    addOrderIdtoOrderAddress: jest.fn(),
    addUser: jest.fn(),
  },
}));

const catalogProduct = { id: 7, productName: 'Oak chair', finalPrice: 7500, price: 9000 };
const cartItem = { ...catalogProduct, id: 51, productId: 7, qty: 2 };

function cartResponse(result) {
  return { data: { status: 'OK', result } };
}

test('checkout saves a delivery address through the existing API before returning to the cart', async () => {
  localStorage.setItem('user_id', '42');
  localStorage.setItem('status', 'true');
  ApiCustomerService.addOrderAddress
    .mockResolvedValueOnce({ data: { status: 'INTERNAL_SERVER_ERROR', result: null } })
    .mockResolvedValueOnce(cartResponse(15));
  render(
    <MemoryRouter initialEntries={['/orderaddress']}>
      <Route path="/orderaddress" component={OrderAddressScreen} />
      <Route path="/cart"><p>Cart review</p></Route>
    </MemoryRouter>
  );
  fireEvent.change(screen.getByLabelText('Flat or house number'), { target: { value: '12' } });
  fireEvent.change(screen.getByLabelText('Area'), { target: { value: 'Kothrud' } });
  fireEvent.change(screen.getByLabelText('City'), { target: { value: 'Pune' } });
  fireEvent.change(screen.getByLabelText('State'), { target: { value: 'Maharashtra' } });
  fireEvent.change(screen.getByLabelText('PIN code'), { target: { value: '411038' } });

  fireEvent.click(screen.getByRole('button', { name: 'Save delivery address' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Could not save your delivery address.');
  expect(localStorage.getItem('address_id')).toBeNull();

  fireEvent.click(screen.getByRole('button', { name: 'Save delivery address' }));
  expect(await screen.findByText('Cart review')).toBeInTheDocument();
  expect(ApiCustomerService.addOrderAddress).toHaveBeenCalledWith({
    userId: 42, flatNo: 12, societyName: '', area: 'Kothrud', city: 'Pune', state: 'Maharashtra', pinCode: '411038',
  });
  expect(localStorage.getItem('address_id')).toBe('15');
  expect(localStorage.getItem('addressStatus')).toBe('true');
});

function renderPayment() {
  localStorage.setItem('user_id', '42');
  localStorage.setItem('status', 'true');
  localStorage.setItem('address_id', '15');
  localStorage.setItem('total_price', '7500');
  localStorage.setItem('cart_size', '1');
  render(<MemoryRouter><PaymentScreen /></MemoryRouter>);
}

test('checkout confirms an order after the existing order, payment, and address requests succeed', async () => {
  ApiCustomerService.addorders.mockResolvedValue(cartResponse(40));
  ApiCustomerService.addDetails.mockResolvedValue(cartResponse(5));
  ApiCustomerService.addpaymentDetails.mockResolvedValue(cartResponse('Payment Done'));
  ApiCustomerService.addOrderIdtoOrderAddress.mockResolvedValue(cartResponse('Done'));
  renderPayment();
  fireEvent.click(screen.getByRole('radio', { name: 'Debit card' }));
  fireEvent.click(screen.getByRole('button', { name: 'Place order' }));

  expect(await screen.findByRole('heading', { name: 'Order placed' })).toBeInTheDocument();
  expect(ApiCustomerService.addorders).toHaveBeenCalledWith(7500, 42);
  expect(ApiCustomerService.addDetails).toHaveBeenCalledWith(42, 40);
  expect(ApiCustomerService.addpaymentDetails).toHaveBeenCalledWith({ paymentType: 'DEBIT', deliveryBoyId: 5, orderId: 40 });
  expect(ApiCustomerService.addOrderIdtoOrderAddress).toHaveBeenCalledWith(15, 40);
  expect(localStorage.getItem('cart_size')).toBe('0');
});

test('a partially completed checkout displays the order reference and blocks a duplicate submission', async () => {
  ApiCustomerService.addorders.mockResolvedValue(cartResponse(40));
  ApiCustomerService.addDetails.mockRejectedValueOnce(new Error());
  renderPayment();
  const button = screen.getByRole('button', { name: 'Place order' });
  fireEvent.click(button);

  expect(await screen.findByRole('alert')).toHaveTextContent('Could not confirm all checkout steps.');
  expect(screen.getByText(/Order reference #40/)).toBeInTheDocument();
  expect(button).toBeDisabled();
  fireEvent.click(button);
  expect(ApiCustomerService.addorders).toHaveBeenCalledTimes(1);
  expect(ApiCustomerService.addpaymentDetails).not.toHaveBeenCalled();
});

function renderCart(addressId) {
  localStorage.setItem('user_id', '42');
  localStorage.setItem('status', 'true');
  localStorage.setItem('addressStatus', 'true');
  if (addressId) localStorage.setItem('address_id', addressId);
  ApiCustomerService.initializeStorefrontCart.mockReturnValue(42);
  ApiCustomerService.getCartByUserId.mockResolvedValue(cartResponse([cartItem]));
  ApiCustomerService.getTAmtUserId.mockResolvedValue(cartResponse(15000));
  ApiCustomerService.getSAmtByUserId.mockResolvedValue(cartResponse(3000));
  render(
    <MemoryRouter initialEntries={['/cart']}>
      <Route path="/cart" component={CartScreen} />
      <Route path="/orderaddress"><p>Address form</p></Route>
      <Route path="/payment"><p>Payment screen</p></Route>
    </MemoryRouter>
  );
}

test('the cart uses the existing add and remove actions and refreshes its quantity', async () => {
  ApiCustomerService.getCartByUserId
    .mockResolvedValueOnce(cartResponse([cartItem]))
    .mockResolvedValueOnce(cartResponse([{ ...cartItem, qty: 3 }]))
    .mockResolvedValueOnce(cartResponse([]));
  ApiCustomerService.addProductToStorefrontCart.mockResolvedValueOnce(undefined);
  ApiCustomerService.deleteCartByUserId.mockResolvedValueOnce(cartResponse('Removed'));
  renderCart();

  fireEvent.click(await screen.findByRole('button', { name: 'Add one more Oak chair' }));
  expect(await screen.findByRole('heading', { name: 'Items (3)' })).toBeInTheDocument();
  expect(ApiCustomerService.addProductToStorefrontCart).toHaveBeenCalledWith(7);
  expect(localStorage.getItem('cart_size')).toBe('3');

  fireEvent.click(screen.getByRole('button', { name: 'Remove Oak chair from cart' }));
  expect(await screen.findByRole('heading', { name: 'Your cart is empty' })).toBeInTheDocument();
  expect(ApiCustomerService.deleteCartByUserId).toHaveBeenCalledWith(51);
  expect(localStorage.getItem('cart_size')).toBe('0');
});

test('the cart opens the existing address form until a delivery address has been saved', async () => {
  renderCart();
  fireEvent.click(await screen.findByRole('button', { name: 'Add delivery address' }));
  expect(await screen.findByText('Address form')).toBeInTheDocument();
  expect(localStorage.getItem('addressStatus')).toBe('true');
});

test('the cart sends its API total to the existing payment screen when an address is ready', async () => {
  renderCart(12);
  fireEvent.click(await screen.findByRole('button', { name: 'Continue to payment' }));
  expect(await screen.findByText('Payment screen')).toBeInTheDocument();
  expect(localStorage.getItem('total_price')).toBe('15000');
});

function renderProductDetails(qty) {
  localStorage.setItem('product_id', '7');
  ApiCustomerService.fetchProductsById.mockResolvedValue({
    data: { result: { ...catalogProduct, description: 'Solid oak frame', rating: 4, qty } },
  });
  render(<MemoryRouter><ProductDetailsScreen /></MemoryRouter>);
}

test('product details shows the actual product and confirms the existing cart action in place', async () => {
  ApiCustomerService.addProductToStorefrontCart.mockResolvedValueOnce(undefined);
  renderProductDetails(4);

  expect(await screen.findByRole('heading', { name: 'Oak chair' })).toBeInTheDocument();
  expect(ApiCustomerService.fetchProductsById).toHaveBeenCalledWith(7);
  expect(screen.getByRole('img', { name: 'Oak chair' })).toHaveAttribute('src', '/images/Oak%20chair.jpg');
  expect(screen.getByText('Solid oak frame')).toBeInTheDocument();
  expect(screen.getByText('4 in stock')).toBeInTheDocument();
  expect(screen.getByText('Save ₹1,500')).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'Add Oak chair to cart' }));
  expect(await screen.findByText('Added to cart.')).toBeInTheDocument();
  expect(ApiCustomerService.addProductToStorefrontCart).toHaveBeenCalledWith(7);
  expect(screen.getByRole('heading', { name: 'Oak chair' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'View cart' })).toHaveAttribute('href', '/cart');
});

test('product details disables Add when the product is out of stock', async () => {
  renderProductDetails(0);

  expect(await screen.findByText('Out of stock')).toBeInTheDocument();
  const add = screen.getByRole('button', { name: 'Add Oak chair to cart' });
  expect(add).toBeDisabled();
  fireEvent.click(add);
  expect(ApiCustomerService.addProductToStorefrontCart).not.toHaveBeenCalled();
});

function renderCategory() {
  localStorage.setItem('category_id', '2');
  localStorage.setItem('category_name', 'Office');
  ApiCustomerService.fetchProductsByCategoryId.mockResolvedValue({ data: { result: [catalogProduct] } });
  ApiCustomerService.fetchAllCategory.mockResolvedValue({
    data: { result: [{ id: 1, categoryName: 'Home' }, { id: 2, categoryName: 'Office' }] },
  });
  render(
    <MemoryRouter initialEntries={['/product-category']}>
      <Route path="/product-category" component={ProductCategoryScreen} />
      <Route path="/product-details"><p>Product details</p></Route>
    </MemoryRouter>
  );
}

test('category tabs switch the collection and price and offer filters use actual prices', async () => {
  renderCategory();
  expect(await screen.findByRole('link', { name: 'Oak chair' })).toBeInTheDocument();
  fireEvent.change(screen.getByRole('spinbutton', { name: 'Max price (₹)' }), { target: { value: '7000' } });
  expect(screen.getByText('No products match these filters.')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }));
  expect(screen.getByRole('link', { name: 'Oak chair' })).toBeInTheDocument();

  ApiCustomerService.fetchProductsByCategoryId.mockResolvedValue({
    data: { result: [
      { ...catalogProduct, id: 8, productName: 'Sofa' },
      { ...catalogProduct, id: 9, productName: 'Coffee table', price: 7500 },
    ] },
  });
  const livingRoom = screen.getByRole('button', { name: 'Living room' });
  fireEvent.click(livingRoom);
  expect(await screen.findByRole('heading', { name: 'Living room' })).toBeInTheDocument();
  expect(livingRoom).toHaveAttribute('aria-pressed', 'true');
  expect(localStorage.getItem('category_id')).toBe('1');
  expect(await screen.findByRole('link', { name: 'Coffee table' })).toBeInTheDocument();

  fireEvent.click(screen.getByRole('checkbox', { name: 'On offer' }));
  expect(screen.getByRole('link', { name: 'Sofa' })).toBeInTheDocument();
  expect(screen.queryByRole('link', { name: 'Coffee table' })).not.toBeInTheDocument();
});

test('the category screen sorts products and retains the product details route', async () => {
  const lessExpensive = { ...catalogProduct, id: 10, productName: 'Side chair', finalPrice: 5000 };
  ApiCustomerService.sortProductsByLowToHigh.mockResolvedValue({
    data: { result: [lessExpensive, catalogProduct] },
  });
  renderCategory();
  expect(await screen.findByRole('link', { name: 'Oak chair' })).toBeInTheDocument();
  expect(ApiCustomerService.fetchProductsByCategoryId).toHaveBeenCalledWith(2);

  fireEvent.change(screen.getByRole('combobox', { name: 'Sort by' }), { target: { value: 'low' } });
  const sideChair = await screen.findByRole('link', { name: 'Side chair' });
  expect(ApiCustomerService.sortProductsByLowToHigh).toHaveBeenCalledWith(2);
  fireEvent.click(sideChair);
  expect(await screen.findByText('Product details')).toBeInTheDocument();
  expect(localStorage.getItem('product_id')).toBe('10');
});

test('the category Add button reports a failed cart request and can be retried', async () => {
  ApiCustomerService.addProductToStorefrontCart
    .mockRejectedValueOnce(new Error('Cart failed'))
    .mockResolvedValueOnce(undefined);
  renderCategory();
  fireEvent.click(await screen.findByRole('button', { name: 'Add Oak chair to cart' }));
  expect(await screen.findByText('Could not add this item to your cart.')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Add Oak chair to cart' }));
  expect(await screen.findByText('Added to cart.')).toBeInTheDocument();
  expect(ApiCustomerService.addProductToStorefrontCart).toHaveBeenCalledWith(7);
});

test('the shared storefront cart increments its count only on API success', async () => {
  const { default: service } = jest.requireActual('./services/customer/ApiCustomerService');
  const add = jest.spyOn(service, 'addProductToCart')
    .mockResolvedValueOnce({ data: { status: 'INTERNAL_SERVER_ERROR', result: null } })
    .mockResolvedValueOnce({ data: { status: 'OK', result: 'Items added' } });
  localStorage.setItem('user_id', '42');
  localStorage.setItem('cart_size', '2');
  try {
    await expect(service.addProductToStorefrontCart(7)).rejects.toThrow();
    expect(localStorage.getItem('cart_size')).toBe('2');
    await service.addProductToStorefrontCart(7);
    expect(add).toHaveBeenLastCalledWith({ userId: 42, productId: 7 });
    expect(localStorage.getItem('cart_size')).toBe('3');
  } finally {
    add.mockRestore();
  }
});

beforeEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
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

function fillRegistration() {
  render(
    <MemoryRouter initialEntries={['/create-account']}>
      <Route path="/create-account" component={CreateAccountScreen} />
      <Route path="/login" component={LoginScreen} />
    </MemoryRouter>
  );
  fireEvent.change(screen.getByLabelText('First name'), { target: { value: 'Store' } });
  fireEvent.change(screen.getByLabelText('Last name'), { target: { value: 'Customer' } });
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'customer@example.org' } });
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'example password' } });
  fireEvent.click(screen.getByRole('button', { name: 'Create account' }));
}

test('registration uses the existing signup API and returns to sign-in with confirmation', async () => {
  ApiCustomerService.addUser.mockResolvedValueOnce({});
  fillRegistration();

  expect(await screen.findByRole('status')).toHaveTextContent('Account created. You can now sign in.');
  expect(screen.getByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
  expect(ApiCustomerService.addUser).toHaveBeenCalledWith({
    firstName: 'Store', lastName: 'Customer', email: 'customer@example.org',
    password: 'example password', phone: '',
  });
});

test('registration keeps the form open when the email is already registered', async () => {
  ApiCustomerService.addUser.mockRejectedValueOnce({ response: { status: 409 } });
  fillRegistration();

  expect(await screen.findByRole('alert')).toHaveTextContent('An account with this email already exists.');
  expect(screen.getByRole('button', { name: 'Create account' })).toBeEnabled();
  expect(screen.getByLabelText('Email')).toHaveValue('customer@example.org');
});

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

test('supplier list displays a request failure inside the table', async () => {
  ApiCustomerService.fetchSupplierList.mockRejectedValue({ response: { status: 500 } });
  render(<MemoryRouter><ShowSupplierList /></MemoryRouter>);

  expect(await screen.findByText(/could not load suppliers/i)).toBeInTheDocument();
});

test('profile save failure keeps the form available for retry', async () => {
  window.localStorage.setItem('user_id', '42');
  window.localStorage.setItem('user_fname', 'Store');
  window.localStorage.setItem('user_lname', 'Admin');
  ApiCustomerService.editUser.mockRejectedValue({ response: { status: 500 } });
  render(<MemoryRouter><Route component={EditProfileScreen} /></MemoryRouter>);

  fireEvent.change(screen.getByLabelText('First Name'), { target: { value: 'Updated' } });
  fireEvent.click(screen.getByRole('button', { name: 'Edit Profile' }));
  expect(await screen.findByRole('alert')).toHaveTextContent(/could not save your profile/i);
  expect(screen.getByLabelText('First Name')).toHaveValue('Updated');
  expect(screen.getByRole('button', { name: 'Edit Profile' })).toBeEnabled();
});
