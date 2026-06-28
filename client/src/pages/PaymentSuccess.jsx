import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { confirmStripePayment } from '../services/api';
import Loader from '../components/Loader';
import { toast } from 'react-toastify';

const PaymentSuccess = () => {
  const [loading, setLoading] = useState(true);
  const [order, setOrder] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    const confirm = async () => {
      try {
        const params = new URLSearchParams(window.location.search);
        const payment = params.get('payment');
        const sessionId = params.get('session_id');

        if (payment !== 'success' || !sessionId) {
          toast.error('Invalid payment success link.');
          navigate('/orders');
          return;
        }

        const res = await confirmStripePayment({ sessionId });
        setOrder(res?.data?.order || res?.data || null);
      } catch (err) {
        toast.error(err.message || 'Payment confirmation failed.');
      } finally {
        setLoading(false);
      }
    };

    confirm();
  }, [navigate]);

  const estimatedDelivery = order?.orderStatus === 'Order Placed' || order?.orderStatus === 'Pending Payment'
    ? '3-5 days'
    : '5-7 days';

  if (loading) {
    return (
      <div className="container py-5 text-center min-vh-75 d-flex flex-column justify-content-center align-items-center">
        <Loader />
        <h4 className="fw-bold mt-4">Finalizing Payment</h4>
        <p className="text-secondary">Please wait...</p>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-lg-7">
          <div className="card shadow-sm border">
            <div className="card-body p-4">
              <h2 className="fw-bold text-success mb-2">Payment Successful</h2>
              <p className="text-secondary mb-4">Thanks for your purchase.</p>

              <div className="row g-3">
                <div className="col-md-6">
                  <div className="text-muted small">Order Number</div>
                  <div className="fw-bold">
                    {order?._id ? `#${order._id.substring(0, 8).toUpperCase()}` : '—'}
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="text-muted small">Payment Method</div>
                  <div className="fw-bold">{order?.paymentMethod || 'STRIPE'}</div>
                </div>
                <div className="col-md-6">
                  <div className="text-muted small">Payment Status</div>
                  <div className="fw-bold">{order?.paymentStatus || 'Paid'}</div>
                </div>
                <div className="col-md-6">
                  <div className="text-muted small">Estimated Delivery</div>
                  <div className="fw-bold">{estimatedDelivery}</div>
                </div>
              </div>

              <div className="d-flex gap-3 mt-4 flex-wrap">
                <button className="btn btn-outline-primary" onClick={() => navigate('/orders')}>
                  View Orders
                </button>
                <button className="btn btn-primary" onClick={() => navigate('/products')}>
                  Continue Shopping
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentSuccess;

