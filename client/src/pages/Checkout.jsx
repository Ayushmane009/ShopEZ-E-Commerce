import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { placeOrder, createStripeSession } from '../services/api';
import { toast } from 'react-toastify';
import { FiCheckCircle } from 'react-icons/fi';


const Checkout = () => {
  const { cartItems, cartTotal, fetchCart } = useCart();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    mobile: '',
    address: '',
    pincode: '',
    paymentMethod: 'COD',
  });
  const [loading, setLoading] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);

  useEffect(() => {
    // Check if redirecting back from a cancelled Stripe payment session
    const params = new URLSearchParams(window.location.search);
    if (params.get('payment') === 'cancelled') {
      toast.warning('Payment was cancelled. Feel free to try again.');
      // Clean up the URL query parameters
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  useEffect(() => {
    if (cartItems.length === 0 && !orderSuccess) {
      // Only redirect to cart if there is no cancellation query parameter in progress
      const params = new URLSearchParams(window.location.search);
      if (params.get('payment') !== 'cancelled') {
        navigate('/cart');
      }
    }
  }, [cartItems, navigate, orderSuccess]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      if (formData.paymentMethod === 'STRIPE') {
        const { data } = await createStripeSession(formData);
        if (data.url) {
          // Redirect the user to the Stripe Checkout page
          window.location.href = data.url;
        } else {
          throw new Error('Could not initiate Stripe payment. Please try again.');
        }
      } else {
        await placeOrder(formData);
        await fetchCart(); // Clears cart in context
        setOrderSuccess(true);
        toast.success('Order placed successfully!');
      }
    } catch (err) {
      toast.error(err.message || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  if (orderSuccess) {
    return (
      <div className="checkout-success py-5 text-center min-vh-75 d-flex flex-column justify-content-center align-items-center">
        <FiCheckCircle size={80} className="text-success mb-4" />
        <h1 className="fw-bold mb-3">Thank You For Your Order!</h1>
        <p className="text-secondary mb-4">Your order has been placed successfully and is being processed.</p>
        <div className="d-flex gap-3">
          <button className="btn btn-outline-primary" onClick={() => navigate('/orders')}>
            View Orders
          </button>
          <button className="btn btn-primary" onClick={() => navigate('/products')}>
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  const shipping = cartTotal > 999 ? 0 : 99;
  const grandTotal = cartTotal + shipping;

  return (
    <div className="checkout-page py-5">
      <div className="container">
        <h1 className="page-title mb-5">Checkout</h1>

        <div className="row g-5">
          <div className="col-lg-8">
            <div className="checkout-form-container p-4 bg-white rounded shadow-sm border">
              <h4 className="fw-bold mb-4 border-bottom pb-3">Shipping Details</h4>
              <form onSubmit={handleSubmit} id="checkout-form">
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label">Full Name</label>
                    <input type="text" className="form-control" name="name" value={formData.name} onChange={handleChange} required />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Email Address</label>
                    <input type="email" className="form-control" name="email" value={formData.email} onChange={handleChange} required />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Mobile Number</label>
                    <input type="tel" className="form-control" name="mobile" value={formData.mobile} onChange={handleChange} required />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Pincode</label>
                    <input type="text" className="form-control" name="pincode" value={formData.pincode} onChange={handleChange} required />
                  </div>
                  <div className="col-12">
                    <label className="form-label">Complete Address</label>
                    <textarea className="form-control" name="address" rows="3" value={formData.address} onChange={handleChange} required></textarea>
                  </div>
                </div>

                <h4 className="fw-bold mt-5 mb-4 border-bottom pb-3">Payment Method</h4>
                <div className="payment-methods">
                  <div className={`form-check custom-radio mb-3 border p-3 rounded cursor-pointer ${formData.paymentMethod === 'COD' ? 'border-primary bg-light-subtle' : ''}`}>
                    <input className="form-check-input" type="radio" name="paymentMethod" id="cod" value="COD" checked={formData.paymentMethod === 'COD'} onChange={handleChange} />
                    <label className="form-check-label ms-2 d-block w-100 fw-bold cursor-pointer" htmlFor="cod">
                      Cash on Delivery (COD)
                      <span className="d-block fw-normal text-muted small mt-1">Pay when you receive your order</span>
                    </label>
                  </div>
                  <div className={`form-check custom-radio border p-3 rounded cursor-pointer ${formData.paymentMethod === 'STRIPE' ? 'border-primary bg-light-subtle' : ''}`}>
                    <input
                      className="form-check-input"
                      type="radio"
                      name="paymentMethod"
                      id="stripe"
                      value="STRIPE"
                      checked={formData.paymentMethod === 'STRIPE'}
                      onChange={handleChange}
                    />
                    <label className="form-check-label ms-2 d-block w-100 fw-bold cursor-pointer" htmlFor="stripe">
                      Online Payment (Stripe)
                      <span className="d-block fw-normal text-muted small mt-1">Pay securely using Stripe Checkout</span>
                    </label>
                  </div>
                </div>
              </form>
            </div>
          </div>

          <div className="col-lg-4">
            <div className="checkout-summary sticky-top p-4 bg-white rounded shadow-sm border" style={{ top: '100px' }}>
              <h4 className="fw-bold mb-4 border-bottom pb-3">Order Summary</h4>
              
              <div className="summary-items mb-4 overflow-auto" style={{ maxHeight: '300px' }}>
                {cartItems.map((item, i) => {
                  const p = item.productId;
                  const price = Math.round(p.price - (p.price * p.discount) / 100);
                  return (
                    <div key={i} className="d-flex align-items-center mb-3">
                      <img src={p.mainImg} alt={p.title} className="rounded" style={{ width: '50px', height: '50px', objectFit: 'cover' }} />
                      <div className="ms-3 flex-grow-1">
                        <h6 className="mb-0 text-truncate" style={{ maxWidth: '150px' }}>{p.title}</h6>
                        <small className="text-muted">Size: {item.size} | Qty: {item.quantity}</small>
                      </div>
                      <span className="fw-bold text-end">₹{(price * item.quantity).toLocaleString()}</span>
                    </div>
                  );
                })}
              </div>

              <div className="border-top pt-3 mb-3">
                <div className="d-flex justify-content-between mb-2">
                  <span className="text-secondary">Subtotal</span>
                  <span className="fw-bold">₹{cartTotal.toLocaleString()}</span>
                </div>
                <div className="d-flex justify-content-between mb-2">
                  <span className="text-secondary">Shipping</span>
                  <span className="fw-bold">{shipping === 0 ? 'Free' : `₹${shipping.toLocaleString()}`}</span>
                </div>
              </div>

              <div className="border-top pt-3 mb-4 d-flex justify-content-between">
                <span className="fw-bold fs-5">Total</span>
                <span className="fw-bold fs-4 text-primary">₹{grandTotal.toLocaleString()}</span>
              </div>

              <button 
                type="submit" 
                form="checkout-form" 
                className="btn btn-primary btn-lg w-100"
                disabled={loading}
              >
                {loading ? 'Processing...' : 'Place Order'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
