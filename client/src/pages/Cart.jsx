import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import CartItem from '../components/CartItem';
import Loader from '../components/Loader';
import { FiArrowRight, FiShoppingBag } from 'react-icons/fi';

const Cart = () => {
  const { cartItems, cartTotal, loading } = useCart();
  const navigate = useNavigate();

  if (loading) return <Loader />;

  if (!cartItems || cartItems.length === 0) {
    return (
      <div className="cart-page py-5">
        <div className="container text-center py-5">
          <div className="empty-cart-state mb-4">
            <FiShoppingBag size={80} className="text-muted mb-3" />
            <h2 className="fw-bold">Your Cart is Empty</h2>
            <p className="text-secondary">Looks like you haven't added anything to your cart yet.</p>
          </div>
          <Link to="/products" className="btn btn-primary btn-lg">
            Start Shopping
          </Link>
        </div>
      </div>
    );
  }

  // Calculate shipping (Free over 999)
  const shipping = cartTotal > 999 ? 0 : 99;
  const grandTotal = cartTotal + shipping;

  return (
    <div className="cart-page py-5">
      <div className="container">
        <h1 className="page-title mb-5">Shopping Cart</h1>
        
        <div className="row g-5">
          <div className="col-lg-8">
            <div className="cart-items-container">
              <div className="d-flex justify-content-between text-muted mb-3 pb-2 border-bottom d-none d-md-flex">
                <span className="w-50">Product</span>
                <span className="w-25 text-center">Quantity</span>
                <span className="w-25 text-end">Total</span>
              </div>
              
              <div className="cart-items-list">
                {cartItems.map((item, index) => (
                  <CartItem key={`${item.productId?._id}-${item.size}-${index}`} item={item} />
                ))}
              </div>
            </div>
          </div>
          
          <div className="col-lg-4">
            <div className="cart-summary sticky-top" style={{ top: '100px' }}>
              <h4 className="fw-bold mb-4">Order Summary</h4>
              
              <div className="summary-row d-flex justify-content-between mb-3">
                <span className="text-secondary">Subtotal</span>
                <span className="fw-bold">₹{cartTotal.toLocaleString()}</span>
              </div>
              
              <div className="summary-row d-flex justify-content-between mb-3">
                <span className="text-secondary">Shipping Estimate</span>
                <span className="fw-bold">{shipping === 0 ? 'Free' : `₹${shipping.toLocaleString()}`}</span>
              </div>
              
              {shipping > 0 && (
                <div className="alert alert-info py-2 small mb-4">
                  Add ₹{(999 - cartTotal).toLocaleString()} more for free shipping!
                </div>
              )}
              
              <hr className="my-4" />
              
              <div className="summary-row d-flex justify-content-between mb-4">
                <span className="fw-bold fs-5">Total</span>
                <span className="fw-bold fs-4 text-primary">₹{grandTotal.toLocaleString()}</span>
              </div>
              
              <button 
                className="btn btn-primary btn-lg w-100"
                onClick={() => navigate('/checkout')}
              >
                Proceed to Checkout <FiArrowRight className="ms-2" />
              </button>
              
              <div className="mt-4 text-center">
                <Link to="/products" className="text-decoration-none text-secondary">
                  Continue Shopping
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
