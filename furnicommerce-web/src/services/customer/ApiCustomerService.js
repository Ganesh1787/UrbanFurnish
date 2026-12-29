import axios from 'axios';
import apiOrigin from '../apiOrigin';

const USER_API_BASE_URL = `${apiOrigin}/customers`;
const SESSION_REQUEST = { withCredentials: true, timeout: 10000 };

const HOME_BY_ROLE = {
    CUSTOMER: '/home',
    SUPPLIER: '/supplierhome',
    DELIVERY_BOY: '/deliveryboyhome',
    ADMIN: '/adminhome',
};

export function homeForRole(role) {
    return HOME_BY_ROLE[role] || '/home';
}

const SESSION_KEYS = [
    'status', 'user_id', 'user_fname', 'user_lname', 'user_email', 'user_phone', 'user_role',
    'cart_size', 'category_id', 'category_name', 'msg', 'product_id', 'searchProductName',
    'deliveryBoyId', 'orderId', 'orderIdForDetails', 'total_price', 'add', 'address_id', 'addressStatus',
];

export function rememberUser(user) {
    const storage = window.localStorage;
    storage.setItem('user_id', user.id);
    storage.setItem('user_fname', user.firstName);
    storage.setItem('user_lname', user.lastName);
    storage.setItem('user_email', user.email);
    storage.setItem('user_phone', user.phone ?? '');
    storage.setItem('user_role', user.role);
    storage.setItem('status', 'true');
}

export function forgetUser() {
    SESSION_KEYS.forEach(key => window.localStorage.removeItem(key));
}

/**
 * ApiCustomerService
 *
 * Wrapper around axios to call backend endpoints related to customers,
 * cart, orders, and categories.
 *
 * Each method returns an axios Promise so callers can chain `.then`/`.catch`.
 */
class ApiCustomerService {
    // user == customer

    /**
     * Create a new customer account
     * @param {Object} user - user payload
     * @returns {Promise} axios POST promise
     */
    addUser(user) {
        return axios.post(USER_API_BASE_URL + '/signup', user);
    }

    addDeliveryUser(user) {
        return axios.post(USER_API_BASE_URL + '/signup/delivery', user, SESSION_REQUEST);
    }

    /**
     * Add supplier with category name (used for special signup path)
     */
    addSupplier(categoryName, user) {
        return axios.put(USER_API_BASE_URL + '/signup/' + encodeURIComponent(categoryName), user, SESSION_REQUEST);
    }

    /**
     * Update user profile
     * @param {Object} user - user payload containing `id`
     */
    editUser(user) {
        return axios.put(USER_API_BASE_URL + '/edit-profile/' + user.id, user);
    }

    editUserPassword(currentPassword, newPassword) {
        return axios.put(USER_API_BASE_URL + '/password', { currentPassword, newPassword }, SESSION_REQUEST);
    }

    /**
     * Authenticate user (login)
     * @param {Object} loginRequest - email and password
     */
    fetchUserByLoginrequest(loginRequest) {
        return axios.post(USER_API_BASE_URL + '/login', loginRequest, SESSION_REQUEST);
    }

    getSession() {
        return axios.get(USER_API_BASE_URL + '/session', SESSION_REQUEST);
    }

    logout() {
        return axios.delete(USER_API_BASE_URL + '/session', SESSION_REQUEST);
    }

    /**
     * Get user address by id
     */
    getUserAddress(user_id) {
        return axios.get(USER_API_BASE_URL + '/address/' + user_id, SESSION_REQUEST);
    }

    /**
     * Update user address
     */
    editUserAddress(userId, address) {
        return axios.put(USER_API_BASE_URL + '/address/' + userId, address, SESSION_REQUEST);
    }

    /**
     * Fetch product by id (used by customer flows)
     */
    fetchProductsById(productId) {
        return axios.get(USER_API_BASE_URL + '/product/' + productId);
    }

    /**
     * Search products by name
     */
    fetchProductsByName(searchName) {
        return axios.get(USER_API_BASE_URL + '/product/search/' + searchName);
    }

    /**
     * Get products by category id
     */
    fetchProductsByCategoryId(categoryId) {
        return axios.get(USER_API_BASE_URL + '/product/list/' + categoryId);
    }
    
    /**
     * Sort products low to high price for a category
     */
    sortProductsByLowToHigh(categoryId) {
        return axios.get(USER_API_BASE_URL + '/product/lowtohigh/' + categoryId);
    }

    /**
     * Sort products high to low price for a category
     */
    sortProductsByHighToLow(categoryId) {
        return axios.get(USER_API_BASE_URL + '/product/hightolow/' + categoryId);
    }

    // Cart related methods
    initializeStorefrontCart() {
        const storage = window.localStorage;
        const userId = Number(storage.getItem('user_id'));
        const cartSize = Number(storage.getItem('cart_size'));
        const cartUserId = Number.isSafeInteger(userId) && userId > 0 ? userId : 9999;
        storage.setItem('user_id', cartUserId);
        storage.setItem('cart_size', Number.isSafeInteger(cartSize) && cartSize >= 0 ? cartSize : 0);
        return cartUserId;
    }

    async addProductToStorefrontCart(productId) {
        const storage = window.localStorage;
        const userId = this.initializeStorefrontCart();
        const { data } = await this.addProductToCart({ userId, productId });
        if (data.status !== 'OK' || !data.result || data.result === 'product not added') {
            throw new Error('The cart API did not confirm the add.');
        }

        if (Number(storage.getItem('user_id')) === userId) {
            storage.setItem('cart_size', Number(storage.getItem('cart_size')) + 1);
            storage.setItem('addressStatus', false);
        }
    }

    addProductToCart(cart){ 
        return axios.post(USER_API_BASE_URL + '/cart', cart);
    }

    getCartByUserId(userId, options){
        return axios.get(USER_API_BASE_URL + '/cart/'+ userId, options);
    }

    deleteCartByUserId(cartId){
        return axios.delete(USER_API_BASE_URL + '/cart/'+ cartId);
    }

    getTAmtUserId(userId){
        return axios.get(USER_API_BASE_URL + '/cart/tamt/'+ userId);
    }

    getSAmtByUserId(userId){
        return axios.get(USER_API_BASE_URL + '/cart/samt/'+ userId);
    }

    /**
     * Create orders (called during payment)
     * @param {number} totalPrice
     * @param {number|string} userId
     */
    addorders(totalPrice, userId) {
        return axios.get(USER_API_BASE_URL+'/orders/'+userId+'/'+totalPrice);
    }
    
    /**
     * Fetch orders list for a user
     */
    fetchOrdersList(user_id) {
        return axios.get(USER_API_BASE_URL + '/orders/' + user_id);
    }

    fetchOrdersdetails(orderId) {
        return axios.get(USER_API_BASE_URL + '/orderdetailslist/' + orderId, SESSION_REQUEST);
    }

    /**
     * Add order details for an order
     */
    addDetails(userId, OrderId) {
        return axios.get( USER_API_BASE_URL + '/orderdetails/'+ userId + '/'+ OrderId);
    }

    /**
     * Post payment details
     */
    addpaymentDetails(payment) {
        return axios.post(USER_API_BASE_URL+'/payment', payment);
    }  

    fetchOrdersListDeliveryBoy(delivery_boy_id) {
        return axios.get(USER_API_BASE_URL + '/ordersfoedb/' + delivery_boy_id);
    }

    deliveredOrder(orderId){
        return axios.get(USER_API_BASE_URL + '/deliveredorder/' + orderId);
    }

    fetchOrdersListAdmin() {
        return axios.get(USER_API_BASE_URL + '/orderslist/', SESSION_REQUEST);
    }

    fetchSupplierList(){
        return axios.get(USER_API_BASE_URL + '/supplierlist', SESSION_REQUEST);
    }
    
    fetchDeliveryBoyList(){
        return axios.get(USER_API_BASE_URL + '/deliveryboylist/', SESSION_REQUEST);
    }

    getCustomerAddressDetails(orderId){
        return axios.get(USER_API_BASE_URL + '/addressdetails/'+orderId);
    }

    fetchAllCategory(){
        return axios.get(USER_API_BASE_URL + '/categorylist/');
    }

    fetchProductsForHomePage(){
        return axios.get(USER_API_BASE_URL + '/homeproductlist/');
    }

    addOrderAddress(address){
        return axios.post(USER_API_BASE_URL+'/orderaddress/', address);
    }

    getOrderAddress(orderId) {
        return axios.get(USER_API_BASE_URL + '/orderaddress/' + orderId);
    }

    addOrderIdtoOrderAddress(addressId, orderId){
        return axios.get(USER_API_BASE_URL + '/orderaddress1/' + addressId+'/'+orderId);
    }

    getUserDetails(customerId){
        return axios.get(USER_API_BASE_URL + '/getuser/' + customerId);
    }
    getCountForAdmin(){
        return axios.post(USER_API_BASE_URL + '/getcount/', null, SESSION_REQUEST);
    }
    deleteSupplier(userId){
        return axios.delete(USER_API_BASE_URL +'/'+ userId, SESSION_REQUEST);
    }
    deleteDelBoy(userId){
        return axios.delete(USER_API_BASE_URL +'/delBoy/'+ userId, SESSION_REQUEST);
    }

}

export default new ApiCustomerService();
