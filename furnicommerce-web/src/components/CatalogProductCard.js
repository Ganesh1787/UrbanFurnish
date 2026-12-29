import { Link } from 'react-router-dom';
import AddToCartButton from './AddToCartButton';
import ProductImage from './ProductImage';

const price = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
});

export default function CatalogProductCard({ product, addingProduct, feedback, onAdd }) {
    const savings = product.price - product.finalPrice;
    return (
        <li className="catalog__product">
            <Link
                className="catalog__product-link"
                to="/product-details"
                onClick={() => window.localStorage.setItem('product_id', product.id)}
            >
                <div className="catalog__image">
                    <ProductImage productName={product.productName} />
                </div>
                <h2>{product.productName}</h2>
            </Link>
            <div className="catalog__purchase">
                <p className="catalog__price">
                    <strong>{price.format(product.finalPrice)}</strong>
                    {savings > 0 && <del>{price.format(product.price)}</del>}
                </p>
                <AddToCartButton
                    productName={product.productName}
                    disabled={addingProduct !== null}
                    isAdding={addingProduct === product.id}
                    onClick={() => onAdd(product)}
                />
                {savings > 0 && <p className="catalog__savings">Save {price.format(savings)}</p>}
            </div>
            <p className="catalog__feedback" role="status">{feedback}</p>
        </li>
    );
}
