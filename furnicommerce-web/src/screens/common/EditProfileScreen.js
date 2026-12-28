import Navigation from "../../components/Navigation";
import ApiCustomerService, { homeForRole } from "../../services/customer/ApiCustomerService";
import React, { Component } from 'react'
import Header from "../../components/Header"

class EditProfileScreen extends Component {

  constructor(props) {
    super(props)
    this.state ={
      id : '',
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      message: '',
      saving: false
  }
    this.editUser = this.editUser.bind(this);
}

componentDidMount() {
    this.setState({
        id: window.localStorage.getItem("user_id"),
        firstName: window.localStorage.getItem("user_fname") || '',
        lastName: window.localStorage.getItem("user_lname") || '',
        email: window.localStorage.getItem("user_email") || '',
        phone: window.localStorage.getItem("user_phone") || '',
        })
}


onChange = (e) =>
        this.setState({ [e.target.name]: e.target.value });

    editUser = async (e) => {
      e.preventDefault();
      const { id, firstName, lastName, phone } = this.state;
      if (!id) {
        this.setState({ message: 'Sign in before editing your profile.' });
        return;
      }
      this.setState({ saving: true, message: '' });
      try {
        const { data } = await ApiCustomerService.editUser({ id, firstName, lastName, phone });
        const user = data.result;
        if (!user) {
          throw new Error('Profile update had no result');
        }
        window.localStorage.setItem("user_fname", user.firstName);
        window.localStorage.setItem("user_lname", user.lastName);
        window.localStorage.setItem("user_email", user.email);
        window.localStorage.setItem("user_phone", user.phone ?? '');
        this.props.history.push(homeForRole(user.role));
      } catch (error) {
        const status = error.response?.status;
        const message = status === 400
          ? 'Enter a first and last name. Each name and the phone number can contain up to 20 characters.'
          : 'Could not save your profile. Please try again.';
        this.setState({ saving: false, message });
      }
  }

  render(){
    return (
      <div>
        <Navigation/>
        <div className="main">
      <Header title="Edit Profile" />
      <br/>
      <form className="form" onSubmit={this.editUser}>
      {this.state.message && <p className="alert alert-danger" role="alert">{this.state.message}</p>}
      <div className="row mb-3">
          <label htmlFor="profile-first-name" className="col-sm-4 col-form-label">First Name</label>
          <div className="col-sm-8">
              <input id="profile-first-name" type="text" className="form-control" name="firstName" value={this.state.firstName} onChange={this.onChange} maxLength={20} required/>
          </div>
       </div>

       <div className="row mb-3">
          <label htmlFor="profile-last-name" className="col-sm-4 col-form-label">Last Name</label>
          <div className="col-sm-8">
              <input id="profile-last-name" type="text" className="form-control" name="lastName" value={this.state.lastName} onChange={this.onChange} maxLength={20} required/>
          </div>
       </div>

       <div className="row mb-3">
          <label htmlFor="profile-email" className="col-sm-4 col-form-label">Email</label>
          <div className="col-sm-8">
              <input id="profile-email" type="email" className="form-control" name="email" value={this.state.email} readOnly/>
          </div>
       </div>

       <div className="row mb-3">
          <label htmlFor="profile-phone" className="col-sm-4 col-form-label">Phone</label>
          <div className="col-sm-8">
              <input id="profile-phone" type="tel" className="form-control" name="phone" value={this.state.phone} onChange={this.onChange} maxLength={20}/>
          </div>
       </div>
        <div className="mb-3">
          <button type="submit" className="btn4 btn-success float-end" disabled={this.state.saving}>
            {this.state.saving ? 'Saving…' : 'Edit Profile'}
          </button>
          <br></br>

        </div>
      </form>
    </div>
      </div>
  )
  }
    
}
export default EditProfileScreen
