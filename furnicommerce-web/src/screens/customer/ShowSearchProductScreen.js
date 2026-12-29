import { useEffect, useState } from 'react';
import CatalogProductCard from '../../components/CatalogProductCard';
import WorkspacePage from '../../components/WorkspacePage';
import ApiCustomerService from '../../services/customer/ApiCustomerService';

export default function ShowSearchProductScreen() {
    const query = window.localStorage.getItem('searchProductName')?.trim() || '';
    const [products, setProducts] = useState([]);
    const [status, setStatus] = useState(query ? 'loading' : 'ready');
    const [attempt, setAttempt] = useState(0);
    const [addingProduct, setAddingProduct] = useState(null);
    const [feedback, setFeedback] = useState(null);

    useEffect(() => {
        if (!query) return;
        let active = true;
        ApiCustomerService.fetchProductsByName(query)
            .then(({ data }) => {
                if (!active) return;
                setProducts(Array.isArray(data.result) ? data.result : []);
                setStatus('ready');
            })
            .catch(() => {
                if (active) setStatus('error');
            });
        return () => { active = false; };
    }, [query, attempt]);

    async function addProduct(product) {
        setAddingProduct(product.id);
        setFeedback(null);
        try {
            await ApiCustomerService.addProductToStorefrontCart(product.id);
            setFeedback({ id: product.id, message: 'Added to cart.' });
        } catch {
            setFeedback({ id: product.id, message: 'Could not add this item to your cart.' });
        } finally {
            setAddingProduct(null);
        }
    }

    return (
        <WorkspacePage title="Search results" layout="search">
            {!query && <p className="workspace-page__notice">Enter a furniture name in the search bar.</p>}
            {status === 'loading' && <p role="status">Searching for “{query}”…</p>}
            {status === 'error' && (
                <div className="workspace-page__notice">
                    <p role="alert">Could not load results for “{query}”.</p>
                    <button className="btn" type="button" onClick={() => {
                        setStatus('loading');
                        setAttempt((previous) => previous + 1);
                    }}>Try again</button>
                </div>
            )}
            {query && status === 'ready' && (
                <>
                    <p className="workspace-search-summary">
                        {products.length} {products.length === 1 ? 'result' : 'results'} for “{query}”
                    </p>
                    {products.length > 0 ? (
                        <ul className="catalog__grid" aria-label="Matching products">
                            {products.map((product) => (
                                <CatalogProductCard
                                    key={product.id}
                                    product={product}
                                    addingProduct={addingProduct}
                                    feedback={feedback?.id === product.id ? feedback.message : null}
                                    onAdd={addProduct}
                                />
                            ))}
                        </ul>
                    ) : <p className="workspace-page__notice">Try another furniture name.</p>}
                </>
            )}
        </WorkspacePage>
    );
}
