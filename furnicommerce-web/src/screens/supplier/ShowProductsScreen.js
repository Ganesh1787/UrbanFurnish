import { Component } from "react";
import { Link } from "react-router-dom";
import WorkspacePage, { WorkspaceTable } from '../../components/WorkspacePage';
import ApiSupplierService from "../../services/supplier/ApiSupplierService";

export default class ShowProductsScreen extends Component {

    constructor(props){
        super(props)
        this.state = {
            products: [],
            categoryName:''
        };
        this.deleteProduct = this.deleteProduct.bind(this);
    }

    componentDidMount() {
        ApiSupplierService.fetchProductsBySupplierId(window.localStorage.getItem("user_id"))//Hard Coded Make Sure if the category id and supplier id is same
        .then((res) => {
            this.setState({products: res.data.result})
        });

        ApiSupplierService.fetchProductCategoryName(window.localStorage.getItem("user_id"))//Hard Coded Make Sure if the category id and supplier id is same
        .then((res) => {
            this.setState({categoryName: res.data.result})
        });
    }

    deleteProduct(productId) {
        ApiSupplierService.deleteProduct(productId)
        .then((res) => {
            window.location.reload();       
        });
       
    }

    render(){
        return (
            <WorkspacePage title="My products">
                <WorkspaceTable label="My products">
                    <thead>
                        <tr>
                        <th scope="col" width="10%">Product id</th>
                        <th scope="col" width="20%">Product Name</th>
                        <th scope="col" width="20%">Category</th>
                        <th scope="col" width="10%">Rating</th>
                        <th scope="col" width="10%">Update Product</th>
                        <th scope="col" width="9%">Delete Product</th>
                        </tr>
                    </thead>
                    <tbody>
                        {
                            this.state.products === null  ?
                            <tr align="center">
                                <td colSpan="6">Products Not Available.</td>
                            </tr> :
                            this.state.products !== null && this.state.products.map((product) => (
                                <tr >
                                    <td>{product.id}</td>
                                    <td>{product.productName}</td>
                                    <td>{this.state.categoryName}</td>
                                    <td>{product.rating}</td>
                                    <td><Link to={"/supplier/updateproduct/"+product.id} className="btn workspace-button--secondary">Update product</Link></td>
                                    <td><button className="btn4 btn-danger" onClick={() => this.deleteProduct(product.id)}>Delete Product</button></td>
                                </tr>
                            ))
                        }
                    </tbody>
                    
                </WorkspaceTable>
            </WorkspacePage>
        );
    }
}
