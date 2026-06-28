import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getMyOrders } from '../services/api';

import Loader from '../components/Loader';
import { FiPackage, FiChevronDown, FiChevronUp } from 'react-icons/fi';
import { useCart } from '../context/CartContext';


const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const [expandedOrder, setExpandedOrder] = useState(null);
  const { fetchCart } = useCart();

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const { data } = await getMyOrders();
        setOrders(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const toggleOrder = (orderId) => {
    if (expandedOrder === orderId) {
      setExpandedOrder(null);
    } else {
      setExpandedOrder(orderId);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Pending Payment': return 'bg-dark text-white';
      case 'Order Placed': return 'bg-info text-dark';
      case 'Processing': return 'bg-warning text-dark';
      case 'Shipped': return 'bg-primary text-white';
      case 'Delivered': return 'bg-success text-white';
      case 'Cancelled': return 'bg-danger text-white';
      default: return 'bg-secondary text-white';
    }
  };

  if (loading) return <Loader />;


  if (orders.length === 0) {
    return (
      <div className="container py-5 text-center min-vh-75 d-flex flex-column justify-content-center align-items-center">
        <FiPackage size={80} className="text-muted mb-4" />
        <h2 className="fw-bold mb-3">No Orders Yet</h2>
        <p className="text-secondary mb-4">Looks like you haven't placed any orders yet.</p>
        <Link to="/products" className="btn btn-primary">Start Shopping</Link>
      </div>
    );
  }

  return (
    <div className="orders-page py-5">
      <div className="container">
        <h1 className="page-title mb-5">My Orders</h1>

        <div className="orders-list">
          {orders.map((order) => (
            <div key={order._id} className="card order-card mb-4 shadow-sm border-0">
              {/* Order Header */}
              <div 
                className="card-header bg-white p-4 cursor-pointer d-flex justify-content-between align-items-center"
                onClick={() => toggleOrder(order._id)}
              >
                <div>
                  <div className="d-flex align-items-center gap-3 mb-2">
                    <span className="fw-bold">Order #{order._id.substring(0, 8).toUpperCase()}</span>
                    <span className={`badge ${getStatusColor(order.orderStatus)} px-3 py-2 rounded-pill`}>
                      {order.orderStatus}
                    </span>
                  </div>
                  <div className="text-muted small">
                    Placed on: {new Date(order.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                  </div>
                </div>
                <div className="text-end">
                  <div className="fw-bold fs-5 text-primary mb-1">₹{order.totalAmount.toLocaleString()}</div>
                  <div className="text-muted small d-flex align-items-center justify-content-end gap-1">
                    {order.products.length} {order.products.length === 1 ? 'item' : 'items'}
                    {expandedOrder === order._id ? <FiChevronUp className="ms-2" /> : <FiChevronDown className="ms-2" />}
                  </div>
                </div>
              </div>

              {/* Order Details (Expandable) */}
              {expandedOrder === order._id && (
                <div className="card-body p-4 border-top bg-light">
                  <div className="row g-4">
                    {/* Products List */}
                    <div className="col-md-7">
                      <h6 className="fw-bold border-bottom pb-2 mb-3">Items in Order</h6>
                      <div className="order-items">
                        {order.products.map((item, index) => (
                          <div key={index} className="d-flex justify-content-between align-items-center mb-2 pb-2 border-bottom border-light">
                            <div>
                              <div className="fw-bold">{item.title}</div>
                              <div className="text-muted small">Size: {item.size} | Qty: {item.quantity}</div>
                            </div>
                            <div className="fw-bold text-secondary">
                              ₹{(item.price * item.quantity).toLocaleString()}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                    
                    {/* Shipping Info */}
                    <div className="col-md-5 border-start-md">
                      <h6 className="fw-bold border-bottom pb-2 mb-3">Shipping Details</h6>
                      <div className="bg-white p-3 rounded shadow-sm">
                        <div className="mb-2"><span className="text-muted">Name:</span> <span className="fw-bold">{order.name}</span></div>
                        <div className="mb-2"><span className="text-muted">Email:</span> {order.email}</div>
                        <div className="mb-2"><span className="text-muted">Phone:</span> {order.mobile}</div>
                        <div className="mb-2"><span className="text-muted">Address:</span> {order.address}, {order.pincode}</div>
                        <div className="mb-2"><span className="text-muted">Payment:</span> <span className="badge bg-secondary">{order.paymentMethod}</span></div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Orders;
