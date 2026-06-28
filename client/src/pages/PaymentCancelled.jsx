import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

const PaymentCancelled = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const payment = params.get('payment');
    if (payment === 'cancelled') {
      toast.warning('Payment cancelled. You can return to your cart and try again.');
    }
  }, []);

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-lg-7">
          <div className="card shadow-sm border">
            <div className="card-body p-4">
              <h2 className="fw-bold text-danger mb-2">Payment Cancelled</h2>
              <p className="text-secondary mb-4">No payment was made.</p>

              <div className="d-flex gap-3 flex-wrap">
                <Link to="/cart" className="btn btn-primary">
                  Return to Cart
                </Link>
                <button className="btn btn-outline-secondary" onClick={() => navigate('/products')}>
                  Continue Shopping
                </button>
              </div>

              <div className="mt-4 text-muted small">
                If you were redirected from Stripe, simply choose a payment method again and complete checkout.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentCancelled;

