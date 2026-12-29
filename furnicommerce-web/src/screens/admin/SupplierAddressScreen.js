import {Link} from 'react-router-dom'
import WorkspacePage from '../../components/WorkspacePage';
import ApiCustomerService from "../../services/customer/ApiCustomerService";
import React, { Component } from 'react'

class SupplierAddress extends Component {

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
    
}



componentDidMount() {
    const supplierId = this.props.match.params.id
  ApiCustomerService.getUserAddress(supplierId)
    .then(res => {
      let address = res.data.result;
      address !== null && this.setState({
        flatNo: address.flatNo,
        societyName: address.societyName,
        area: address.area,
        city: address.city,
        pinCode: address.pinCode,
        state: address.state,
        })
  });
}

  render(){
    return (
      <WorkspacePage title="Supplier address" layout="form">
      <div className="workspace-form">
      <div className="row mb-3">
          <label htmlFor="workspace-flatNo" className="col-sm-4 col-form-label">Flat No</label>
          <div className="col-sm-8">
              <input id="workspace-flatNo" type="text" className="form-control" name="flatNo" value={this.state.flatNo} readOnly/>
          </div>
       </div>

       <div className="row mb-3">
          <label htmlFor="workspace-societyName" className="col-sm-4 col-form-label">Society Name </label>
          <div className="col-sm-8">
              <input id="workspace-societyName" type="text" className="form-control" name="societyName" value={this.state.societyName} readOnly/>
          </div>
       </div>

       <div className="row mb-3">
          <label htmlFor="workspace-area" className="col-sm-4 col-form-label">Area</label>
          <div className="col-sm-8">
              <input id="workspace-area" type="text" className="form-control" name="area" value={this.state.area} readOnly/>
          </div>
       </div>

       <div className="row mb-3">
          <label htmlFor="workspace-city" className="col-sm-4 col-form-label">City</label>
          <div className="col-sm-8">
              <input id="workspace-city" type="text" className="form-control" name="city" value={this.state.city} readOnly/>
          </div>
       </div>

       <div className="row mb-3">
          <label htmlFor="workspace-pinCode" className="col-sm-4 col-form-label">pincode</label>
          <div className="col-sm-8">
              <input id="workspace-pinCode" type="text" className="form-control" name="pinCode" value={this.state.pinCode} readOnly/>
          </div>
       </div>

       <div className="row mb-3">
          <label htmlFor="workspace-state" className="col-sm-4 col-form-label">state</label>
          <div className="col-sm-8">
              <input id="workspace-state" type="text" className="form-control" name="state" value={this.state.state} readOnly/>
          </div>
       </div>
        <div className="mb-3">
          <Link to="/showsupplier" className="btn btn-success" >
            Supplier List
          </Link>
          <br></br>

        </div>
      </div>
      </WorkspacePage>
  )
  }
    
}
export default SupplierAddress