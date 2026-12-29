import {Link} from 'react-router-dom'
import React, { Component } from 'react'
import WorkspacePage, { WorkspaceTable } from '../../components/WorkspacePage';
import ApiCustomerService from "../../services/customer/ApiCustomerService";

class AdminOrdersDetailsForDeliveredScreen extends Component{

    constructor(props) {
        super(props)
        this.state = {
            orderDetails :[],
      }
        this.getOrdersDetails = this.getOrdersDetails.bind(this);
        this.backToOrderHistory = this.backToOrderHistory.bind(this);
    }
    
    componentDidMount() {
      this.getOrdersDetails();
    }

    getOrdersDetails() {
        ApiCustomerService.fetchOrdersdetails(window.localStorage.getItem("orderIdForDetails"))
        .then((res) => {
            this.setState({orderDetails : res.data.result})
        }); 
    }

    backToOrderHistory(){
        this.props.history.push('/deliveredorderforadmin');
    }

    render() {
    return (
       <WorkspacePage title="Delivered order details">
        <WorkspaceTable label="Delivered order details">
            <thead>
                <tr>
                    <th>Product Name</th>
                    <th>QTY</th>
                   
                    <th>Final Price</th>
                </tr>
            </thead>
            <tbody>
                {this.state.orderDetails.map(
                        order =>
                            <tr>
                                <td>{order.productName}</td>
                                <td>{order.qty}</td>
                               
                                <td>{order.finalPrice}</td>
                            </tr>
                    )
                }
            </tbody>    

        </WorkspaceTable>
        <div className="workspace-page__actions"><button className="btn4 btn-success" onClick={() => this.backToOrderHistory()}>Back</button></div>
       </WorkspacePage>
    );
    }
}
export default AdminOrdersDetailsForDeliveredScreen