import WorkspacePage from '../../components/WorkspacePage';
import React, { Component } from 'react'
class ProfileScreen extends Component {

    constructor(props) {
        super(props)
        this.state ={
          id : '',
          firstName: '',
          lastName: '',
          email: '',
          phone: '',
          message: ''
      }
    }
    
    componentDidMount() {
      const userId = window.localStorage.getItem("user_id");
      if (userId && userId !== "undefined") {
        // Fetch from backend
        import("../../services/customer/ApiCustomerService").then(({default: ApiCustomerService}) => {
          ApiCustomerService.getUserDetails(userId)
            .then(res => {
              const user = res.data.result;
              if (user) {
                this.setState({
                  id: user.id,
                  firstName: user.firstName,
                  lastName: user.lastName,
                  email: user.email,
                  phone: user.phone,
                });
              } else {
                this.setState({
                  id: '',
                  firstName: '',
                  lastName: '',
                  email: '',
                  phone: '',
                });
              }
            })
            .catch(() => {
              this.setState({
                id: '',
                firstName: '',
                lastName: '',
                email: '',
                phone: '',
              });
            });
        });
      } else {
        this.setState({
          id: '',
          firstName: '',
          lastName: '',
          email: '',
          phone: '',
        });
      }
    }
    
      render(){
        return (
          <WorkspacePage title="My profile" layout="form">
          <div className="workspace-form">
          <div className="row mb-3">
              <label htmlFor="workspace-firstName" className="col-sm-4 col-form-label">First Name</label>
              <div className="col-sm-8">
                  <input id="workspace-firstName" type="text" className="form-control" name="firstName" value={this.state.firstName}readOnly/>
              </div>
           </div>
    
           <div className="row mb-3">
              <label htmlFor="workspace-lastName" className="col-sm-4 col-form-label">Last Name</label>
              <div className="col-sm-8">
                  <input id="workspace-lastName" type="text" className="form-control" name="lastName" value={this.state.lastName} readOnly/>
              </div>
           </div>
    
           <div className="row mb-3">
              <label htmlFor="workspace-email" className="col-sm-4 col-form-label">Email</label>
              <div className="col-sm-8">
                  <input id="workspace-email" type="email" className="form-control" name="email" value={this.state.email} readOnly/>
              </div>
           </div>
    
           <div className="row mb-3">
              <label htmlFor="workspace-phone" className="col-sm-4 col-form-label">Phone</label>
              <div className="col-sm-8">
                  <input id="workspace-phone" type="text" className="form-control" name="phone" value={this.state.phone} readOnly/>
              </div>
           </div>
          </div>
          </WorkspacePage>
      )
      }
        
    }
export default ProfileScreen