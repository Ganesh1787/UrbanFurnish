import {Link} from 'react-router-dom'
import React, { Component } from 'react'
import Navigation from "../../components/Navigation";
import ApiCustomerService from "../../services/customer/ApiCustomerService";

class SupplierListScreen extends Component{

    constructor(props) {
        super(props)
        this.state = {
          suppliers:[],
          message: 'Loading suppliers…'
      }
        this.getSupplierList = this.getSupplierList.bind(this);
        this.addSupplier = this.addSupplier.bind(this);
    }
    
    componentDidMount() {
      this.getSupplierList();
    }

    getSupplierList() {
        ApiCustomerService.fetchSupplierList()
        .then(({ data }) => {
            if (!Array.isArray(data.result)) {
                throw new Error('Invalid supplier list');
            }
            this.setState({ suppliers: data.result, message: 'No suppliers available.' });
        })
        .catch(() => {
            this.setState({ message: 'Could not load suppliers. Refresh to try again.' });
        });
    }

    addSupplier() {
        this.props.history.push('/addSupplier');
    }
    deleteSupplier(id){
        ApiCustomerService.deleteSupplier(id)
        .then((res) => {
            window.location.reload();
         });
        }
    render() {
    return (
       <div>
           <Navigation/>
            <div className="container">
        <h2 className="text-center">Supplier List</h2>
        <table className="table table-striped">
            <thead>
                <tr>
                    <th>First Name</th>
                    <th>Last Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Products</th>
                    <th>Check Available Products</th>
                    <th>Address</th>
                    <th>Delete </th>
                </tr>
            </thead>
            <tbody>
                {this.state.suppliers.length === 0 && (
                    <tr><td colSpan={8} role="status">{this.state.message}</td></tr>
                )}
                {this.state.suppliers.map(
                        supplier =>
                        <tr key={supplier.id}>
                                <td>{supplier.firstName}</td>
                                <td>{supplier.lastName}</td>
                                <td>{supplier.email}</td>
                                <td >{supplier.phone}</td>
                                <td><Link to={"/supplier/showproductsbysupplier/"+supplier.id} className="btn btn-warning">Check Products</Link></td>
                                <td><Link to={"/addproductfromsupplier/"+supplier.id} className="btn btn-warning">Check Available Products</Link></td>
                                <td><Link to={"/supplieraddress/"+supplier.id} className="btn btn-warning">Address</Link></td>
                                <td><button className="btn btn-danger" onClick={() => this.deleteSupplier(supplier.id)}>Delete</button></td>
                            </tr>
                    )
                }
            </tbody>  
        </table>
        <button className="btn btn-dark" onClick={this.addSupplier}>Add Supplier</button>
    </div>
    
       </div>
    );
    }
}
export default SupplierListScreen
