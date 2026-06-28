import { Link } from 'react-router-dom';
import { FiShoppingCart } from 'react-icons/fi';

const ProductCard = ({ product }) => {
  const discountedPrice = Math.round(
    product.price - (product.price * product.discount) / 100
  );

  return (
    <div className="product-card">
      <Link to={`/products/${product._id}`} className="text-decoration-none">
        <div className="product-card-img-wrapper">
          <img
            src={product.mainImg}
            alt={product.title}
            className="product-card-img"
            loading="lazy"
          />
          {product.discount > 0 && (
            <span className="product-discount-badge">-{product.discount}%</span>
          )}
          {product.stock <= 0 && (
            <div className="product-out-of-stock">Out of Stock</div>
          )}
        </div>
        <div className="product-card-body">
          <span className="product-category-tag">{product.category}</span>
          <h3 className="product-card-title">{product.title}</h3>
          <div className="product-card-price">
            <span className="price-current">₹{discountedPrice.toLocaleString()}</span>
            {product.discount > 0 && (
              <span className="price-original">₹{product.price.toLocaleString()}</span>
            )}
          </div>
        </div>
      </Link>
    </div>
  );
};

export default ProductCard;
