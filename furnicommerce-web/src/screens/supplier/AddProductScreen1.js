import { useEffect, useState } from 'react';
import { Link, useHistory } from 'react-router-dom';
import WorkspacePage from '../../components/WorkspacePage';
import ApiSupplierService from '../../services/supplier/ApiSupplierService';

export default function AddProductScreen1() {
    const history = useHistory();
    const userId = window.localStorage.getItem('user_id');
    const [categoryName, setCategoryName] = useState('');
    const [categoryError, setCategoryError] = useState(false);
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        let active = true;
        ApiSupplierService.fetchProductCategoryName(userId)
            .then(({ data }) => {
                if (!data.result) throw new Error('Missing supplier category');
                if (active) setCategoryName(data.result);
            })
            .catch(() => { if (active) setCategoryError(true); });
        return () => { active = false; };
    }, [userId]);

    async function addProduct(event) {
        event.preventDefault();
        if (saving || !categoryName) return;
        const form = new FormData(event.currentTarget);
        setSaving(true);
        setError('');
        try {
            const { data } = await ApiSupplierService.addProductBySupplier(categoryName, form);
            if (data.status !== 'OK') throw new Error('Product upload failed');
            history.push('/supplierhome', { notice: 'Product added successfully.' });
        } catch {
            setError('Could not add the product. Check the details and try again.');
            setSaving(false);
        }
    }

    return (
        <WorkspacePage title="Add product" layout="form">
            <form className="workspace-product-form" onSubmit={addProduct}>
                {categoryError && <p role="alert">Could not load your supplier category.</p>}
                {error && <p role="alert">{error}</p>}
                <label className="workspace-product-form__wide">
                    Product name
                    <input className="form-control" name="productName" required />
                </label>
                <label className="workspace-product-form__wide">
                    Product description
                    <textarea className="form-control" name="description" rows={3} required />
                </label>
                <label>
                    MRP
                    <input className="form-control" name="price" type="number" required />
                </label>
                <label>
                    Discount %
                    <input className="form-control" name="discount" type="number" required />
                </label>
                <label>
                    Quantity
                    <input className="form-control" name="qty" type="number" required />
                </label>
                <label>
                    Category name
                    <input className="form-control" name="categoryName" value={categoryName} readOnly />
                </label>
                <label className="workspace-product-form__wide">
                    Product image
                    <input className="form-control" name="productImage" type="file" required />
                </label>
                <div className="workspace-page__actions workspace-product-form__wide">
                    <button className="btn" type="submit" disabled={saving || !categoryName}>
                        {saving ? 'Adding product…' : 'Add product'}
                    </button>
                    <Link className="workspace-page__secondary" to="/supplierhome">Back to dashboard</Link>
                </div>
            </form>
        </WorkspacePage>
    );
}
