import "../../App.css"
import {Link} from 'react-router-dom'
import WorkspacePage from '../../components/WorkspacePage';
import ApiCustomerService from "../../services/customer/ApiCustomerService";
import React, { Component } from 'react'
import {toast} from "react-toastify";
import "react-toastify/dist/ReactToastify.css";



toast.configure()
 
class AddSupplierScreen extends Component {

  constructor(props) {
    super(props)
    this.state ={
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      phone: '',
      categoryName:'',
      message: ''
  }
    this.registerUser = this.registerUser.bind(this);
}

onChange = (e) =>
        this.setState({ [e.target.name]: e.target.value });

    registerUser = (e) => {
      e.preventDefault();
      const regex = /^(([^<>()[\]\.,;:\s@\"]+(\.[^<>()[\]\.,;:\s@\"]+)*)|(\".+\"))@(([^<>()[\]\.,;:\s@\"]+\.)+[^<>()[\]\.,;:\s@\"]{2,})$/i;
      let user = {firstName: this.state.firstName, lastName: this.state.lastName, email: this.state.email, password: this.state.password, phone: this.state.phone};
      if(!this.state.email || regex.test(this.state.email) === false){
        this.setState({
            error: "Email is not valid"
        }); return false;}
      
        ApiCustomerService.addSupplier(this.state.categoryName, user)
       .then(res => {
            this.props.history.push('/addaddress/' + res.data.result);
          })
          .catch(error => {
            const status = error.response?.status;
            toast.error(status === 401 || status === 403 ? 'Sign in as an administrator.' : 'Could not create the supplier account. Check the details and password.');
          });
  }

  render(){
    return (
      <WorkspacePage title="Add supplier account" layout="form">
      <div className="workspace-form">
      <div className="row mb-3">
          <label htmlFor="workspace-firstName" className="col-sm-4 col-form-label">First Name</label>
          <div className="col-sm-8">
              <input id="workspace-firstName" type="text" className="form-control" name="firstName" value={this.state.firstName} onChange={this.onChange}/>
          </div>
       </div>

       <div className="row mb-3">
          <label htmlFor="workspace-lastName" className="col-sm-4 col-form-label">Last Name</label>
          <div className="col-sm-8">
              <input id="workspace-lastName" type="text" className="form-control" name="lastName" value={this.state.lastName} onChange={this.onChange}/>
          </div>
       </div>

       <div className="row mb-3">
          <label htmlFor="workspace-email" className="col-sm-4 col-form-label">Email</label>
          <div className="col-sm-8">
              <input id="workspace-email" type="email" className="form-control" name="email" value={this.state.email} onChange={this.onChange}/>
              <span className="text-danger">{this.state.error}</span>
          </div>
       </div>

       <div className="row mb-3">
          <label htmlFor="workspace-password" className="col-sm-4 col-form-label">Password</label>
          <div className="col-sm-8">
              <input id="workspace-password" type="password" className="form-control" name="password" autoComplete="new-password" minLength={8} maxLength={72} value={this.state.password} onChange={this.onChange}/>
          </div>
       </div>

       <div className="row mb-3">
          <label htmlFor="workspace-phone" className="col-sm-4 col-form-label">Phone</label>
          <div className="col-sm-8">
              <input id="workspace-phone" type="text" className="form-control" name="phone" value={this.state.phone} onChange={this.onChange}/>
          </div>
       </div>

       <div className="row mb-3">
          <label htmlFor="workspace-categoryName" className="col-sm-4 col-form-label">Category Name</label>
          <div className="col-sm-8">
              <input id="workspace-categoryName" type="text" className="form-control" name="categoryName" value={this.state.categoryName} onChange={this.onChange}/>
          </div>
       </div>

        <div className="mb-3">
          <button className="btn4 btn-success" onClick={this.registerUser}>
            Add Address
          </button>
          
          <br></br>

        </div>
      </div>
      </WorkspacePage>
  )
  }
    
}
export default AddSupplierScreen
