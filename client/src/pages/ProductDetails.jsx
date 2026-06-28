import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getProductById } from '../services/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/Loader';
import { FiArrowLeft, FiShoppingCart, FiCheck, FiTruck, FiShield } from 'react-icons/fi';

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, loading: cartLoading } = useCart();
  const { isAuthenticated } = useAuth();
  
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [activeImage, setActiveImage] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const { data } = await getProductById(id);
        setProduct(data);
        setActiveImage(data.mainImg);
        if (data.sizes && data.sizes.length > 0) {
          setSelectedSize(data.sizes[0]);
        }
      } catch (err) {
        setError(err.message || 'Product not found');
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/products/${id}` } });
      return;
    }
    
    if (!selectedSize && product.sizes?.length > 0) {
      alert('Please select a size');
      return;
    }

    await addToCart(product._id, selectedSize || 'One Size', quantity);
  };

  if (loading) return <Loader />;
  if (error) return <div className="container py-5 text-center text-danger">{error}</div>;
  if (!product) return null;

  const discountedPrice = Math.round(product.price - (product.price * product.discount) / 100);
  const allImages = [product.mainImg, ...(product.carousel || [])].filter((img, i, arr) => arr.indexOf(img) === i);

  return (
    <div className="product-details-page py-5">
      <div className="container">
        <Link to="/products" className="btn btn-link text-decoration-none mb-4 ps-0 text-secondary">
          <FiArrowLeft className="me-2" /> Back to Products
        </Link>

        <div className="row g-5">
          {/* Images Gallery */}
          <div className="col-lg-6">
            <div className="product-gallery">
              <div className="main-image-container">
                <img src={activeImage} alt={product.title} className="main-image img-fluid rounded shadow-sm w-100" />
                {product.discount > 0 && (
                  <div className="product-discount-badge large">-{product.discount}%</div>
                )}
              </div>
              
              {allImages.length > 1 && (
                <div className="thumbnail-container mt-3 d-flex gap-2 overflow-auto">
                  {allImages.map((img, index) => (
                    <div 
                      key={index} 
                      className={`thumbnail ${activeImage === img ? 'active' : ''}`}
                      onClick={() => setActiveImage(img)}
                    >
                      <img src={img} alt={`${product.title} view ${index + 1}`} className="img-fluid rounded" />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Product Info */}
          <div className="col-lg-6">
            <div className="product-info-wrapper">
              <div className="d-flex align-items-center gap-2 mb-2">
                <span className="badge bg-secondary">{product.category}</span>
                <span className="badge bg-light text-dark border">{product.gender}</span>
              </div>
              
              <h1 className="product-title fw-bold mb-3">{product.title}</h1>
              
              <div className="product-pricing mb-4">
                <span className="h2 fw-bold text-primary mb-0">₹{discountedPrice.toLocaleString()}</span>
                {product.discount > 0 && (
                  <span className="text-muted text-decoration-line-through ms-3 fs-5">
                    ₹{product.price.toLocaleString()}
                  </span>
                )}
              </div>
              
              <p className="product-description text-secondary mb-4 lh-lg">
                {product.description}
              </p>

              {/* Size Selection */}
              {product.sizes && product.sizes.length > 0 && (
                <div className="size-selector mb-4">
                  <div className="d-flex justify-content-between align-items-end mb-2">
                    <h6 className="fw-bold mb-0">Select Size</h6>
                  </div>
                  <div className="d-flex gap-2 flex-wrap">
                    {product.sizes.map((size) => (
                      <button
                        key={size}
                        className={`btn size-btn ${selectedSize === size ? 'active' : ''}`}
                        onClick={() => setSelectedSize(size)}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Quantity */}
              <div className="quantity-selector mb-4">
                <h6 className="fw-bold mb-2">Quantity</h6>
                <div className="d-flex align-items-center">
                  <button 
                    className="btn btn-outline-secondary"
                    onClick={() => setQuantity(q => Math.max(1, q - 1))}
                    disabled={quantity <= 1}
                  >-</button>
                  <span className="mx-3 fw-bold">{quantity}</span>
                  <button 
                    className="btn btn-outline-secondary"
                    onClick={() => setQuantity(q => Math.min(product.stock, q + 1))}
                    disabled={quantity >= product.stock}
                  >+</button>
                  <span className="ms-3 text-muted small">
                    {product.stock > 0 ? `${product.stock} items available` : 'Out of stock'}
                  </span>
                </div>
              </div>

              {/* Add to Cart */}
              <button 
                className="btn btn-primary btn-lg w-100 add-to-cart-btn mb-4"
                onClick={handleAddToCart}
                disabled={product.stock <= 0 || cartLoading}
              >
                {cartLoading ? (
                  <span>Adding...</span>
                ) : product.stock > 0 ? (
                  <><FiShoppingCart className="me-2" /> Add to Cart</>
                ) : (
                  'Out of Stock'
                )}
              </button>

              {/* Perks */}
              <div className="product-perks rounded bg-light p-4">
                <div className="d-flex align-items-center mb-3">
                  <FiTruck className="text-primary me-3 fs-4" />
                  <div>
                    <h6 className="mb-0 fw-bold">Free Delivery</h6>
                    <span className="text-muted small">Enter postal code for Delivery Availability</span>
                  </div>
                </div>
                <div className="d-flex align-items-center">
                  <FiCheck className="text-primary me-3 fs-4" />
                  <div>
                    <h6 className="mb-0 fw-bold">Return Delivery</h6>
                    <span className="text-muted small">Free 30 Days Delivery Returns. Details</span>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
