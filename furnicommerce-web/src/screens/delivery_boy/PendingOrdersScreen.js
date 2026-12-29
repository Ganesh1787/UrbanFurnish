import {Link} from 'react-router-dom'
import React, { Component } from 'react'
import WorkspacePage, { WorkspaceTable } from '../../components/WorkspacePage';
import ApiCustomerService from "../../services/customer/ApiCustomerService";

class PendingOrdersScreen extends Component{

    constructor(props) {
        super(props)
        this.state = {
          orders:[],
          message:'No Pending Orders'
      }
        this.getOrdersList = this.getOrdersList.bind(this);
        this.orderDetails = this.orderDetails.bind(this);
        this.addressDetails = this.addressDetails.bind(this);
    }
    
    componentDidMount() {
      this.getOrdersList();
    }

    getOrdersList() {
        ApiCustomerService.fetchOrdersListDeliveryBoy(window.localStorage.getItem("user_id"))
        .then((res) => {
            this.setState({orders: res.data.result})
        });
    }

    orderDetails(orderId) {
        window.localStorage.setItem("orderIdForDetails", orderId)
        this.props.history.push('/orderdetailspending');
    }

    addressDetails(orderId) {
        window.localStorage.setItem("orderIdForDetails", orderId)
        this.props.history.push('/addressdetails2');
    }

    deliveredOrder(orderId) {
        ApiCustomerService.deliveredOrder(orderId)
        .then((res) => {
            alert("Order Delivered")
            window.location.reload();        
        });
    }

    render() {
    return (
       <WorkspacePage title="Pending deliveries">
        <WorkspaceTable label="Pending deliveries">
            <thead>
                <tr>
                    <th>Orders Amount</th>
                    <th>Order Date</th>
                    <th>Order Status</th>
                    <th>Delivered  </th>
                    <th>Delivery Date</th>
                    <th>Delivery Address</th>
                    <th>Details</th>
                </tr>
            </thead>
            <tbody>
                {this.state.orders.filter(order => order.orderDeliveryStatus === 'PENDING').length == 0 && <tr><td colSpan={7}>{this.state.message}</td></tr>}
                {this.state.orders.map(
                        order =>
                        order.orderDeliveryStatus === 'PENDING' && <tr key={order.id}>
                                <td>{order.totalPrice}</td>
                                <td>{order.orderDate}</td>
                                <td className="nameColor1"><h5>{order.orderDeliveryStatus}</h5></td>
                                <td><button className="btn4 btn-danger" onClick={() => this.deliveredOrder(order.id)}>Delivered</button></td>
                                <td>{order.deliveryDate}</td>
                                <td><button className="btn4 btn-success" onClick={() => this.addressDetails(order.id)}>Address</button></td>
                                <td><button className="btn4 btn-success" onClick={() => this.orderDetails(order.id)}>Details</button></td>
                                
                            </tr>
                    )
                }
            </tbody>         
        </WorkspaceTable>
       </WorkspacePage>
    );
    }
}
export default PendingOrdersScreen