export default function ProductImage({ productName, alt = '', loading = 'lazy' }) {
    const filename = productName === 'Blue MDF Wooden Wall Decor Plates'
        ? productName + '.jpg.webp'
        : productName + '.jpg';

    return (
        <img
            src={'/images/' + encodeURIComponent(filename)}
            alt={alt}
            loading={loading}
            onError={(event) => {
                const image = event.currentTarget;
                if (image.src.endsWith('.jpg')) image.src += '.webp';
                else image.hidden = true;
            }}
        />
    );
}
