import Axios from 'axios';
import apiOrigin from '../apiOrigin';

const USER_API_BASE_URL = `${apiOrigin}/supplier`;
const axios = Axios.create({ withCredentials: true, timeout: 10000 });

/**
 * ApiSupplierService
 *
 * HTTP helper for supplier-related endpoints (products, supplier profile, addresses).
 * Methods return axios Promises.
 */
class ApiSupplierService {
    // user == supplier

    /**
     * Get products for a supplier
     * @param {number|string} supplierId
     */
    fetchProductsBySupplierId(supplierId) {
        return axios.get(USER_API_BASE_URL + '/showproducts/' + supplierId);
    }

    /**
     * Add product under a category (admin path)
     */
    addProduct(CategoryName, product) {
        return axios.put(USER_API_BASE_URL + '/addproduct/'+CategoryName, product);
    }
     
    /**
     * Add product by supplier (supplier path)
     */
    addProductBySupplier(CategoryName, product) {
        return axios.put(USER_API_BASE_URL + '/addproductbysupplier/'+CategoryName, product);
    }

    /**
     * Fetch product by id
     */
    fetchProductsById(productId) {
        return axios.get(USER_API_BASE_URL + '/product/' + productId);
    }

    /**
     * Update product data
     */
    updateProduct(product) {
        return axios.put(USER_API_BASE_URL + '/updateproduct/' + product.id, product);
    }

    deleteProduct(productId){
        return axios.delete(USER_API_BASE_URL + '/product/'+ productId);
    }

    fetchProductCategoryName(supplierId){
        return axios.get(USER_API_BASE_URL + '/productcategoryname/' + supplierId);
    }

    fetchSuppliedProducts(supplierId){
        return axios.get(USER_API_BASE_URL + '/suppliedproducts/' + supplierId)
    }

    deleteFromSuppliedProducts(productId){
        return axios.delete(USER_API_BASE_URL + '/suppliedproducts/'+ productId);
    }

    addAddress(supplierId, address) {
        return axios.put(USER_API_BASE_URL + '/address/' + supplierId , address);
    }
}

export default new ApiSupplierService();
