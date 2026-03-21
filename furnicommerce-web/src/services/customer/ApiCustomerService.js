import axios from 'axios';

const USER_API_BASE_URL = 'http://localhost:8080/customers';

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
        return axios.post(USER_API_BASE_URL + '/signup/', user);
    }

    /**
     * Add supplier with category name (used for special signup path)
     */
    addSupplier(categoryName, user) {
        return axios.put(USER_API_BASE_URL + '/signup/'+categoryName, user);
    }

    /**
     * Update user profile
     * @param {Object} user - user payload containing `id`
     */
    editUser(user) {
        return axios.put(USER_API_BASE_URL + '/edit-profile/' + user.id, user);
    }

    /**
     * Change user password
     * @param {string|number} user_id
     * @param {string} pwd
     */
    editUserPassword(user_id, pwd) {
        return axios.put(USER_API_BASE_URL + '/change_pwd/' + user_id + '/'+pwd);
    }

    /**
     * Authenticate user (login)
     * @param {Object} loginRequest - { username, password } or similar
     */
    fetchUserByLoginrequest(loginRequest) {
        return axios.post(USER_API_BASE_URL + '/login', loginRequest);
    }

    /**
     * Get user address by id
     */
    getUserAddress(user_id) {
        return axios.get(USER_API_BASE_URL + '/address/' + user_id);
    }

    /**
     * Update user address
     */
    editUserAddress(userId, address) {
        return axios.put(USER_API_BASE_URL + '/address/' + userId, address);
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
    addProductToCart(cart){ 
        return axios.post(USER_API_BASE_URL + '/cart', cart);
    }

    getCartByUserId(userId){
        return axios.get(USER_API_BASE_URL + '/cart/'+ userId);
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
        return axios.get(USER_API_BASE_URL + '/orderdetailslist/' + orderId);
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

    updateCartUserId(userId){
        return axios.get( USER_API_BASE_URL + '/cartupdate/'+ userId);
    }

    fetchOrdersListDeliveryBoy(delivery_boy_id) {
        return axios.get(USER_API_BASE_URL + '/ordersfoedb/' + delivery_boy_id);
    }

    deliveredOrder(orderId){
        return axios.get(USER_API_BASE_URL + '/deliveredorder/' + orderId);
    }

    fetchOrdersListAdmin() {
        return axios.get(USER_API_BASE_URL + '/orderslist/');
    }

    fetchSupplierList(){
        return axios.get(USER_API_BASE_URL + '/supplierlist/');
    }
    
    fetchDeliveryBoyList(){
        return axios.get(USER_API_BASE_URL + '/deliveryboylist/');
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
        return axios.post(USER_API_BASE_URL + '/getcount/');
    }
    deleteSupplier(userId){
        return axios.delete(USER_API_BASE_URL +'/'+ userId);
    }
    deleteDelBoy(userId){
        return axios.delete(USER_API_BASE_URL +'/delBoy/'+ userId);
    }

    /**
     * OAuth Google login
     * @param {Object} tokenData - Google OAuth token data { token, email, name }
     */
    loginWithGoogle(tokenData) {
        return axios.post(USER_API_BASE_URL + '/oauth/google', tokenData);
    }

    /**
     * Send OTP to mobile number
     * @param {string} phone - Mobile phone number
     */
    sendOtpToPhone(phone) {
        return axios.post(USER_API_BASE_URL + '/otp/send', { phone });
    }

    /**
     * Verify OTP and login
     * @param {Object} otpData - { phone, otp }
     */
    verifyOtpLogin(otpData) {
        return axios.post(USER_API_BASE_URL + '/otp/verify', otpData);
    }
}

export default new ApiCustomerService();