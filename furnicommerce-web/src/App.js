import './App.css';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {BrowserRouter as Router, Redirect, Route, Switch, useHistory, useLocation} from 'react-router-dom'
import HomeScreen from './screens/common/HomeScreen';
import CreateAccountScreen from './screens/customer/CreateAccountScreen';
import LoginScreen from './screens/common/LoginScreen';
import AboutUsScreen from './screens/common/AboutUsScreen';
import ContactUsScreen from './screens/common/ContactUsScreen';
import TermAndConditionScreen from './screens/common/TermAndConditionScreen';
import FAQSScreen from './screens/common/FAQSScreen';
import PrivacyPolicyScreen from './screens/common/PrivacyPolicyScreen';
import ProductCategoryScreen from './screens/customer/ProductCategoryScreen';
import CartScreen from './screens/customer/CartScreen';
import PaymentScreen from './screens/customer/PaymentScreen';
import LogoutScreen from './screens/common/LogoutScreen';
import ProductDetailsScreen from './screens/customer/ProductDetailsScreen';
import ProfileScreen from './screens/common/ProfileScreen';
import EditProfileScreen from './screens/common/EditProfileScreen';
import ChangeAddressScreen from './screens/common/ChangeAddressScreen';
import OrderHistoryScreen from './screens/common/OrderHistoryScreen';
import ShowSearchProductScreen from './screens/customer/ShowSearchProductScreen';
import ChangePasswordScreen from './screens/common/ChangePassword';
import OrderDetailsPageScreen from './screens/common/OrderDetailsPage';
import DeliveryBoyHomeScreen from './screens/delivery_boy/DeliveryBoyHomeScreen';
import DeliveredOrdersScreen from './screens/delivery_boy/DeliverdOrdersScreen';
import PendingOrdersScreen from './screens/delivery_boy/PendingOrdersScreen';
import OrderDetailsForPendingScreen from './screens/delivery_boy/OrderDetailsForPending';
import OrdersDetailsForDeliveredScreen from './screens/delivery_boy/OrdersDetailsForDelivered';
import PendingOrdersListScreen from './screens/admin/PendingOrdersListScreen';
import DeliverdOrdersListScreen from './screens/admin/DeliverdOrdersListScreen';
import AdminHomeScreen from './screens/admin/AdminHomeScreen';
import AdminOrdersDetailsForDeliveredScreen from './screens/admin/AdminOrdersDetailsForDelivered';
import AdminOrdersDetailsForPendingScreen from './screens/admin/AdminOrderDetailsForPending';
import ShowSupplierListScreen from './screens/admin/ShowSupplierList';
import AddSupplierScreen from './screens/admin/AddSupplierScreen';
import ShowDeliveryBoyScreen from './screens/admin/ShowDeliveryBoyScreen';
import AddDeliveryBoy from './screens/admin/AddDeliveryBoy';
import AddressDetailsScreen1 from './screens/delivery_boy/AddressDetailsScreen1';
import AddressDetailsScreen2 from './screens/delivery_boy/AddressDetailsScreen2';
import SupplierHomeScreen from './screens/supplier/SupplierHomeScreen';
import AddProductScreen from './screens/supplier/AddProductScreen';
import ShowProductsScreen from './screens/supplier/ShowProductsScreen';
import UpdateProductScreen from './screens/supplier/UpdateProductScreen';
import OrderAddressScreen from './screens/customer/OrderAddressScreen';
import ShowOrderAddress from './screens/customer/ShowOrderAddress';
import AddProductFromSupplierScreen from './screens/admin/AddProductFromSupplierScreen';
import AddAddressScreen from './screens/admin/AddAdressScreen';
import SupplierAddress from './screens/admin/SupplierAddressScreen';
import ShowProductsBySupplierScreen from './screens/admin/ShowProductsBySupplierScreen'
import Footer from "./components/Footer";
import AdminRoute from './components/AdminRoute';
import ApiCustomerService, { forgetUser, rememberUser } from './services/customer/ApiCustomerService';
  import AddProductScreen1 from '../src/screens/supplier/AddProductScreen1';

 

function ScrollOnPageChange() {
  const history = useHistory();
  const location = useLocation();
  const previousPath = useRef(location.pathname);

  useLayoutEffect(() => {
    const changedPage = previousPath.current !== location.pathname;
    previousPath.current = location.pathname;
    if (changedPage && history.action !== 'POP' && !location.hash) {
      window.scrollTo(0, 0);
    }
  }, [history, location]);

  return null;
}

/**
 * Main application component that defines client-side routes.
 *
 * - Renders the router and maps URL paths to screen components.
 * - No props. Returns the main layout (content area + footer).
 */
function App() {
  const [checkingSession, setCheckingSession] = useState(
    () => window.localStorage.getItem('status') === 'true'
  );

  useEffect(() => {
    if (window.localStorage.getItem('status') !== 'true') return;
    let active = true;
    ApiCustomerService.getSession()
      .then(({ data }) => {
        if (active) rememberUser(data.result);
      })
      .catch(() => {
        if (active) forgetUser();
      })
      .finally(() => {
        if (active) setCheckingSession(false);
      });
    return () => { active = false; };
  }, []);

  if (checkingSession) return <p className="container py-4" role="status">Checking sign-in…</p>;

  return (
    <div className="page-container">
    <div className="content-wrap">

    <Router>
      <ScrollOnPageChange />
      <div>
        <Switch>
          {/* Redirect root to /home */}
          <Route exact path="/" component={()=> (<Redirect to ='/home' />)}/>
          <Route path="/home" component={HomeScreen}/>
          <Route path="/create-account" component={CreateAccountScreen}/>
          <Route path="/login" component={LoginScreen}/>
          <Route path="/aboutus" component={AboutUsScreen}/>
          <Route path="/contactus" component={ContactUsScreen}/>
          <Route path="/termsnconditions" component={TermAndConditionScreen}/>
          <Route path="/faqs" component={FAQSScreen}/>
          <Route path="/privacypolicy" component={PrivacyPolicyScreen}/>
          <Route path="/product-category" component={ProductCategoryScreen}/>
          <Route path="/cart" component={CartScreen}/> 
          <Route path="/payment" component={PaymentScreen}/>
          <Route path="/logout" component={LogoutScreen}/>
          <Route path="/product-details" component={ProductDetailsScreen}/>
          <Route path="/myaccount/profile" component={ProfileScreen}/>
          <Route path="/myaccount/editprofile" component={EditProfileScreen}/>
          <Route path="/myaccount/change-password" component={ChangePasswordScreen}/>
          <Route path="/myaccount/changeaddress" component={ChangeAddressScreen}/>
          <Route path="/myaccount/orderhistory" component={OrderHistoryScreen}/>
          <Route path="/show-search-product" component={ShowSearchProductScreen}/>
          <Route path="/orderDetailsPage" component={OrderDetailsPageScreen}/>
          <Route path="/deliveryboyhome" component={DeliveryBoyHomeScreen}/>
          <Route path="/pendingorderfordb" component={PendingOrdersScreen}/>
          <Route path="/deliveredorderfordb" component={DeliveredOrdersScreen}/>
          <Route path="/orderdetailspending" component={OrderDetailsForPendingScreen}/>
          <Route path="/orderdetailsdelivered" component={OrdersDetailsForDeliveredScreen}/>
          <AdminRoute path="/pendingorderforadmin" component={PendingOrdersListScreen}/>
          <AdminRoute path="/deliveredorderforadmin" component={DeliverdOrdersListScreen}/>
          <AdminRoute path="/adminhome" component={AdminHomeScreen}/>
          <AdminRoute path="/adminorderdetailsdelivered" component={AdminOrdersDetailsForDeliveredScreen}/>
          <AdminRoute path="/adminorderdetailspending" component={AdminOrdersDetailsForPendingScreen}/>
          <AdminRoute path="/showsupplier" component={ShowSupplierListScreen}/>
          <AdminRoute path="/addproductfromsupplier/:id" component={AddProductFromSupplierScreen} />
          <AdminRoute path="/addSupplier" component={AddSupplierScreen}/>
          <AdminRoute path="/showdeliveryboy" component={ShowDeliveryBoyScreen}/>
          <AdminRoute path="/adddeliveryboy" component={AddDeliveryBoy}/>
          <Route path="/addressdetails1" component={AddressDetailsScreen1}/>
          <Route path="/addressdetails2" component={AddressDetailsScreen2}/>
          <Route path="/supplierhome" component={SupplierHomeScreen}/>
          <Route path="/addproduct" component={AddProductScreen1}/>
          <Route path="/supplier/showproducts" component={ShowProductsScreen}/>
          <Route path="/supplier/updateproduct/:id" component={UpdateProductScreen}/>
          <Route path="/orderaddress" component={OrderAddressScreen}/>
          <Route path="/showorderaddress" component={ShowOrderAddress}/>
          <AdminRoute path="/addaddress/:id" component={AddAddressScreen}/>
          <AdminRoute path="/supplieraddress/:id" component={SupplierAddress} />
          <AdminRoute path="/supplier/showproductsbysupplier/:id" component={ShowProductsBySupplierScreen}/>
        </Switch>
      </div>
    </Router>
    </div>
    <Footer />
    </div>
  );
}

export default App;
