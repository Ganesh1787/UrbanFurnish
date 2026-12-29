import {Link} from 'react-router-dom'
import WorkspacePage from '../../components/WorkspacePage';
import ApiCustomerService from "../../services/customer/ApiCustomerService";
import React, { Component } from 'react'
import ApiSupplierService from '../../services/supplier/ApiSupplierService';
import {toast} from "react-toastify";
import "react-toastify/dist/ReactToastify.css";



toast.configure()

class AddAddressScreen extends Component {

  constructor(props) {
    super(props)
    this.state ={
      flatNo : '',
      societyName: '',
      area: '',
      city: '',
      pinCode: '',
      state: '',
      message: ''
  }
    this.addAddress = this.addAddress.bind(this);
}

componentDidMount() {
  this.state.id = window.localStorage.getItem("user_id");

}


onChange = (e) =>
        this.setState({ [e.target.name]: e.target.value });

      addAddress(){
          const supplierId =  this.props.match.params.id;
      let addr = {flatNo: this.state.flatNo, societyName: this.state.societyName, area: this.state.area, city: this.state.city, pinCode: this.state.pinCode, state: this.state.state};
      ApiSupplierService.addAddress(supplierId, addr)
          .then(res => {
              let message = res.data.result;
              toast.success("Supplier Registered Successfully");
            
              this.props.history.push('/adminhome');

          });
  }

  render(){
    return (
      <WorkspacePage title="Edit supplier address" layout="form">
      <div className="workspace-form">
      <div className="row mb-3">
          <label htmlFor="workspace-flatNo" className="col-sm-4 col-form-label">Flat No</label>
          <div className="col-sm-8">
              <input id="workspace-flatNo" type="text" className="form-control" name="flatNo" value={this.state.flatNo} onChange={this.onChange}/>
          </div>
       </div>

       <div className="row mb-3">
          <label htmlFor="workspace-societyName" className="col-sm-4 col-form-label">Society Name </label>
          <div className="col-sm-8">
              <input id="workspace-societyName" type="text" className="form-control" name="societyName" value={this.state.societyName} onChange={this.onChange}/>
          </div>
       </div>

       <div className="row mb-3">
          <label htmlFor="workspace-area" className="col-sm-4 col-form-label">Area</label>
          <div className="col-sm-8">
              <input id="workspace-area" type="text" className="form-control" name="area" value={this.state.area} onChange={this.onChange}/>
          </div>
       </div>

       <div className="row mb-3">
          <label htmlFor="workspace-city" className="col-sm-4 col-form-label">City</label>
          <div className="col-sm-8">
              <input id="workspace-city" type="text" className="form-control" name="city" value={this.state.city} onChange={this.onChange}/>
          </div>
       </div>

       <div className="row mb-3">
          <label htmlFor="workspace-pinCode" className="col-sm-4 col-form-label">pincode</label>
          <div className="col-sm-8">
              <input id="workspace-pinCode" type="text" className="form-control" name="pinCode" value={this.state.pinCode} onChange={this.onChange}/>
          </div>
       </div>

       <div className="row mb-3">
          <label htmlFor="workspace-state" className="col-sm-4 col-form-label">state</label>
          <div className="col-sm-8">
              <input id="workspace-state" type="text" className="form-control" name="state" value={this.state.state} onChange={this.onChange}/>
          </div>
       </div>
        <div className="mb-3">
          <button className="btn4 btn-success" onClick={this.addAddress}>
            Register Supplier
          </button>
          <br></br>

        </div>
      </div>
      </WorkspacePage>
  )
  }
    
}
export default AddAddressScreen