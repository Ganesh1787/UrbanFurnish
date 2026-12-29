import {Link} from 'react-router-dom'
import React, { Component } from 'react'
import WorkspacePage, { WorkspaceTable } from '../../components/WorkspacePage';
import ApiCustomerService from "../../services/customer/ApiCustomerService";

class DeliveryBoyListScreen extends Component{

    constructor(props) {
        super(props)
        this.state = {
          boys:[],
          message:'No Delivery Boy Available'
      }
        this.getDeliveryBoyList = this.getDeliveryBoyList.bind(this);
        this.addDeliveryBoy = this.addDeliveryBoy.bind(this);
    }
    
    componentDidMount() {
      this.getDeliveryBoyList();
    }

    getDeliveryBoyList() {
        ApiCustomerService.fetchDeliveryBoyList()
        .then((res) => {
            this.setState({boys: res.data.result})
        });
    }

    addDeliveryBoy() {
        this.props.history.push('/adddeliveryboy');
    }
    deleteDelBoy(id){
        ApiCustomerService.deleteDelBoy(id)
  .then((res) => {
     window.location.reload();
  });
}

    render() {
    return (
       <WorkspacePage title="Delivery partners">
        <WorkspaceTable label="Delivery partners">
            <thead>
                <tr>
                    <th>First Name</th>
                    <th>Last Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Delete</th>
                </tr>
            </thead>
            <tbody>
                {this.state.boys.length == 0 && <tr><td colSpan={5}>{this.state.message}</td></tr>}
                {this.state.boys.map(
                        boy =>
                        <tr key={boy.id}>
                                <td>{boy.firstName}</td>
                                <td>{boy.lastName}</td>
                                <td>{boy.email}</td>
                                <td >{boy.phone}</td>
                                <td><button className="btn btn-danger" onClick={() => this.deleteDelBoy(boy.id)}>Delete</button></td>
                            </tr>
                    )
                }
            </tbody>

        </WorkspaceTable>
        <div className="workspace-page__actions"><button className="btn btn-dark " onClick={() => this.addDeliveryBoy()}>Add Delivery Boy</button></div>
       </WorkspacePage>
    );
    }
}
export default DeliveryBoyListScreen