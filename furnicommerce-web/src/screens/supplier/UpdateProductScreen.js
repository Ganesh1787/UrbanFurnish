import "../../App.css"
import {Link} from 'react-router-dom'
import WorkspacePage from '../../components/WorkspacePage';
import { Component } from "react";
import ApiSupplierService from "../../services/supplier/ApiSupplierService";

export default class UpdateProductScreen extends Component {

    constructor(props) {
        super(props)
        this.state ={
            productName: '',
            description:'',
            rating: '',
            price: '',
            discount: '',
            finalPrice: '',
            qty: ''
            
        }
    }

    onChange = e =>{
        this.setState({ [e.target.name]: e.target.value });
    }

    componentDidMount() {
        const productId = this.props.match.params.id;
        if(productId) {
            this.findProductById(productId)
            console.log(productId);
        }
    }

    findProductById = (productId) => {
        ApiSupplierService.fetchProductsById(productId)
            .then((response) => {
                if(response != null) {
                    this.setState({
                        id: response.data.result.id,
                        productName: response.data.result.productName, 
                        description: response.data.result.description,
                        rating: response.data.result.rating,
                        price: response.data.result.price,
                        discount: response.data.result.discount,
                        finalPrice: response.data.result.finalPrice,
                        qty: response.data.result.qty,
                        
                    })
                }
            })
    }

    updateProduct = (e) => {
        e.preventDefault();

        const product = {
            id: this.state.id, 
            productName: this.state.productName, 
            description: this.state.description, 
            price: this.state.price, 
            discount: this.state.discount, 
            finalPrice: this.state.price - (this.state.discount * this.state.price / 100), 
            qty: this.state.qty, 
            
        };

        ApiSupplierService.updateProduct(product)
            .then(res => {
                alert("Product Updates successfully")
                this.props.history.push('/supplier/showproducts');
            });
        
    };

    render(){
        return (
            <WorkspacePage title="Update product" layout="form">
            <div className="workspace-form">
            <div className="row mb-3">
                <label htmlFor="workspace-productName" className="col-sm-2 col-form-label">Product Name</label>
                <div className="col-sm-10">
                    <input id="workspace-productName" type="text" required autoComplete="off" className="form-control" name="productName" value={this.state.productName} onChange={this.onChange}/>
                </div>
            </div>
            <div className="row mb-3">
                <label htmlFor="workspace-description" className="col-sm-2 col-form-label">Product Description</label>
                <div className="col-sm-10">
                    <input id="workspace-description" type="text" className="form-control" name="description" value={this.state.description} onChange={this.onChange} />
                </div>

            </div>
            <div className="row mb-3">
                <label htmlFor="workspace-price" className="col-sm-2 col-form-label">MRP</label>
                <div className="col-sm-10">
                    <input id="workspace-price" type="number" className="form-control" name="price" value={this.state.price} onChange={this.onChange} />
                </div>
            </div>
            <div className="row mb-3">
                <label htmlFor="workspace-discount" className="col-sm-2 col-form-label">Discount %</label>
                <div className="col-sm-10">
                    <input id="workspace-discount" type="number" className="form-control" name="discount" value={this.state.discount} onChange={this.onChange} />
                </div>
            </div>

            <div className="row mb-3">
                <label htmlFor="workspace-qty" className="col-sm-2 col-form-label">Quantity</label>
                <div className="col-sm-10">
                    <input id="workspace-qty" type="number" className="form-control" name="qty" value={this.state.qty} onChange={this.onChange} />
                </div>
            </div>
            
            <div className="mb-3">
                <div className="float-start" >
                <Link to="/supplierhome">Home Page</Link>
                </div>
                <button className="btn4 btn-success" onClick={this.updateProduct}>
                Update Product
                </button>
                <br></br>

            </div>
            </div>
            </WorkspacePage>
        );
    }
}