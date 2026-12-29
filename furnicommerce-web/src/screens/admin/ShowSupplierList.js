import { Component } from 'react';
import { Link } from 'react-router-dom';
import WorkspacePage, { WorkspaceTable } from '../../components/WorkspacePage';
import ApiCustomerService from '../../services/customer/ApiCustomerService';
import './ShowSupplierList.css';

export default class SupplierListScreen extends Component {
    state = { suppliers: [], message: 'Loading suppliers…', deleteError: '' };

    componentDidMount() {
        this.getSupplierList();
    }

    getSupplierList() {
        ApiCustomerService.fetchSupplierList()
            .then(({ data }) => {
                if (!Array.isArray(data.result)) throw new Error('Invalid supplier list');
                this.setState({ suppliers: data.result, message: 'No suppliers available.' });
            })
            .catch(() => this.setState({ message: 'Could not load suppliers. Refresh to try again.' }));
    }

    deleteSupplier(id) {
        this.setState({ deleteError: '' });
        ApiCustomerService.deleteSupplier(id)
            .then(({ data }) => {
                if (data?.status && data.status !== 'OK') throw new Error('Supplier could not be deleted');
                this.getSupplierList();
            })
            .catch(() => this.setState({ deleteError: 'Could not delete the supplier. Please try again.' }));
    }

    render() {
        const { suppliers, message, deleteError } = this.state;
        return (
            <WorkspacePage title="Suppliers" layout="supplier-list"
                actions={<Link className="btn" to="/addSupplier">Add supplier</Link>}>
                {deleteError && <p className="workspace-page__notice" role="alert">{deleteError}</p>}
                <WorkspaceTable label="Suppliers">
                    <thead>
                        <tr>
                            <th scope="col">Supplier</th>
                            <th scope="col">Email</th>
                            <th scope="col">Phone</th>
                            <th scope="col">Products</th>
                            <th scope="col">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {suppliers.length === 0 && <tr><td colSpan={5} role="status">{message}</td></tr>}
                        {suppliers.map(({ id, firstName, lastName, email, phone }) => (
                            <tr key={id}>
                                <th scope="row">{firstName} {lastName}</th>
                                <td>{email}</td>
                                <td>{phone}</td>
                                <td>
                                    <div className="supplier-list__actions">
                                        <Link className="supplier-list__link" to={`/supplier/showproductsbysupplier/${id}`}>View products</Link>
                                        <Link className="btn workspace-button--secondary" to={`/addproductfromsupplier/${id}`}>Available to add</Link>
                                    </div>
                                </td>
                                <td>
                                    <div className="supplier-list__actions">
                                        <Link className="supplier-list__link" to={`/supplieraddress/${id}`}>Address</Link>
                                        <button className="btn btn-danger" type="button" onClick={() => this.deleteSupplier(id)}>
                                            Delete<span className="sr-only"> {firstName} {lastName}</span>
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </WorkspaceTable>
            </WorkspacePage>
        );
    }
}
