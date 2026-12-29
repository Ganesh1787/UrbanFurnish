import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import WorkspacePage, { WorkspaceTable } from '../../components/WorkspacePage';
import ApiCustomerService from '../../services/customer/ApiCustomerService';

const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });

export default function OrderHistoryScreen() {
    const [orders, setOrders] = useState(null);
    const [error, setError] = useState(false);

    useEffect(() => {
        let active = true;
        ApiCustomerService.fetchOrdersList(window.localStorage.getItem('user_id'))
            .then(({ data }) => {
                if (!Array.isArray(data.result)) throw new Error('Order history unavailable');
                if (active) setOrders(data.result);
            })
            .catch(() => { if (active) setError(true); });
        return () => { active = false; };
    }, []);

    return (
        <WorkspacePage title="Order history">
            {error && <p className="workspace-page__notice" role="alert">Could not load your orders.</p>}
            {!error && !orders && <p role="status">Loading your orders…</p>}
            {orders?.length === 0 && (
                <div className="workspace-page__notice">
                    <p>You have no orders yet.</p>
                    <Link className="btn" to="/home">Shop furniture</Link>
                </div>
            )}
            {orders?.length > 0 && (
                <WorkspaceTable label="Order history">
                    <thead>
                        <tr>
                            <th scope="col">Order</th>
                            <th scope="col">Total</th>
                            <th scope="col">Placed</th>
                            <th scope="col">Status</th>
                            <th scope="col">Delivery date</th>
                            <th scope="col">Order links</th>
                        </tr>
                    </thead>
                    <tbody>
                        {orders.map((order) => (
                            <tr key={order.id}>
                                <td>#{order.id}</td>
                                <td>{currency.format(order.totalPrice)}</td>
                                <td>{order.orderDate}</td>
                                <td><span className="workspace-order-status">{order.orderDeliveryStatus}</span></td>
                                <td>{order.deliveryDate}</td>
                                <td>
                                    <div className="workspace-order-links">
                                        <Link to="/showorderaddress" onClick={() => window.localStorage.setItem('orderIdForDetails', order.id)}>Address</Link>
                                        <Link to="/orderDetailsPage" onClick={() => window.localStorage.setItem('orderIdForDetails', order.id)}>Details</Link>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </WorkspaceTable>
            )}
        </WorkspacePage>
    );
}
