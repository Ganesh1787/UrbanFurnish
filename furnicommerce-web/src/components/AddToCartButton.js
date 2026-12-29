import React from 'react';
import { faPlus } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import './AddToCartButton.css';

export default function AddToCartButton({ productName, onClick, disabled, isAdding, label = 'Add' }) {
    return (
        <button
            className="add-to-cart-button"
            type="button"
            onClick={onClick}
            disabled={disabled || isAdding}
            aria-label={isAdding ? `Adding ${productName} to cart` : `Add ${productName} to cart`}
            aria-busy={isAdding}
        >
            {!isAdding && <FontAwesomeIcon icon={faPlus} aria-hidden="true" />}
            {isAdding ? 'Adding…' : label}
        </button>
    );
}
