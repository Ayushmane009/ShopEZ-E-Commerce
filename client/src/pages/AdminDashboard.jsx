import { useState, useEffect } from 'react';
import { 
  getProducts, createProduct, updateProduct, deleteProduct,
  getAllOrders, updateOrderStatus, getOrderStats, getAllUsers
} from '../services/api';
import Loader from '../components/Loader';
import { toast } from 'react-toastify';
import { 
  FiShoppingBag, FiPackage, FiUsers, FiDollarSign, 
  FiEdit, FiTrash2, FiPlus, FiX 
} from 'react-icons/fi';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(true);
  
  // Data States
  const [stats, setStats] = useState({ totalOrders: 0, totalRevenue: 0 });

  // Payment filter for admin orders
  const [paymentFilter, setPaymentFilter] = useState('all');
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);

  // Modal States
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productForm, setProductForm] = useState({
    title: '', description: '', mainImg: '', category: '', gender: 'Unisex',
    price: '', discount: '0', stock: ''
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [statsRes, productsRes, ordersRes, usersRes] = await Promise.all([
        getOrderStats(),
        getProducts({ limit: 100 }), // Fetching more for admin view
        getAllOrders(),
        getAllUsers()
      ]);
      
      setStats(statsRes.data);
      setProducts(productsRes.data.products || []);
      setOrders(ordersRes.data || []);
      setUsers(usersRes.data || []);
    } catch (err) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // --- Product Management ---
  const handleProductChange = (e) => {
    setProductForm({ ...productForm, [e.target.name]: e.target.value });
  };

  const openProductModal = (product = null) => {
    if (product) {
      setEditingProduct(product);
      setProductForm({
        title: product.title,
        description: product.description,
        mainImg: product.mainImg,
        category: product.category,
        gender: product.gender,
        price: product.price,
        discount: product.discount,
        stock: product.stock
      });
    } else {
      setEditingProduct(null);
      setProductForm({
        title: '', description: '', mainImg: '', category: '', gender: 'Unisex',
        price: '', discount: '0', stock: ''
      });
    }
    setShowProductModal(true);
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingProduct) {
        await updateProduct(editingProduct._id, productForm);
        toast.success('Product updated');
      } else {
        await createProduct(productForm);
        toast.success('Product created');
      }
      setShowProductModal(false);
      fetchData(); // Refresh data
    } catch (err) {
      toast.error(err.message || 'Operation failed');
    }
  };

  const handleDeleteProduct = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await deleteProduct(id);
        toast.success('Product deleted');
        fetchData();
      } catch (err) {
        toast.error('Failed to delete product');
      }
    }
  };

  // --- Order Management ---
  const handleStatusChange = async (id, status) => {
    try {
      await updateOrderStatus(id, { orderStatus: status });
      toast.success('Order status updated');
      fetchData();
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="admin-dashboard py-4">
      <div className="container-fluid px-4">
        <h2 className="fw-bold mb-4">Admin Dashboard</h2>

        {/* Top Stats Cards */}
        <div className="row g-4 mb-5">
          <div className="col-sm-6 col-xl-3">
            <div className="card dashboard-card border-0 shadow-sm rounded-4 bg-primary text-white h-100">
              <div className="card-body d-flex align-items-center justify-content-between p-4">
                <div>
                  <h6 className="opacity-75 mb-1">Total Revenue</h6>
                  <h3 className="fw-bold mb-0">₹{stats.totalRevenue.toLocaleString()}</h3>
                </div>
                <div className="dashboard-icon-wrapper bg-white bg-opacity-25 rounded-circle p-3">
                  <FiDollarSign size={24} />
                </div>
              </div>
            </div>
          </div>
          <div className="col-sm-6 col-xl-3">
            <div className="card dashboard-card border-0 shadow-sm rounded-4 bg-success text-white h-100">
              <div className="card-body d-flex align-items-center justify-content-between p-4">
                <div>
                  <h6 className="opacity-75 mb-1">Total Orders</h6>
                  <h3 className="fw-bold mb-0">{stats.totalOrders}</h3>
                </div>
                <div className="dashboard-icon-wrapper bg-white bg-opacity-25 rounded-circle p-3">
                  <FiPackage size={24} />
                </div>
              </div>
            </div>
          </div>
          <div className="col-sm-6 col-xl-3">
            <div className="card dashboard-card border-0 shadow-sm rounded-4 bg-warning text-white h-100">
              <div className="card-body d-flex align-items-center justify-content-between p-4">
                <div>
                  <h6 className="opacity-75 mb-1">Total Products</h6>
                  <h3 className="fw-bold mb-0">{products.length}</h3>
                </div>
                <div className="dashboard-icon-wrapper bg-white bg-opacity-25 rounded-circle p-3">
                  <FiShoppingBag size={24} />
                </div>
              </div>
            </div>
          </div>
          <div className="col-sm-6 col-xl-3">
            <div className="card dashboard-card border-0 shadow-sm rounded-4 bg-info text-white h-100">
              <div className="card-body d-flex align-items-center justify-content-between p-4">
                <div>
                  <h6 className="opacity-75 mb-1">Total Users</h6>
                  <h3 className="fw-bold mb-0">{users.length}</h3>
                </div>
                <div className="dashboard-icon-wrapper bg-white bg-opacity-25 rounded-circle p-3">
                  <FiUsers size={24} />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Dashboard Tabs */}
        <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
          <div className="card-header bg-white border-bottom p-0">
            <ul className="nav nav-tabs admin-tabs border-0">
              <li className="nav-item">
                <button 
                  className={`nav-link ${activeTab === 'dashboard' ? 'active' : ''}`}
                  onClick={() => setActiveTab('dashboard')}
                >
                  Overview
                </button>
              </li>
              <li className="nav-item">
                <button 
                  className={`nav-link ${activeTab === 'products' ? 'active' : ''}`}
                  onClick={() => setActiveTab('products')}
                >
                  Products
                </button>
              </li>
              <li className="nav-item">
                <button 
                  className={`nav-link ${activeTab === 'orders' ? 'active' : ''}`}
                  onClick={() => setActiveTab('orders')}
                >
                  Orders
                </button>
              </li>
              <li className="nav-item">
                <button 
                  className={`nav-link ${activeTab === 'users' ? 'active' : ''}`}
                  onClick={() => setActiveTab('users')}
                >
                  Users
                </button>
              </li>
            </ul>
          </div>

          <div className="card-body p-0">
            {/* --- Products Tab --- */}
            {activeTab === 'products' && (
              <div className="p-4">
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <h5 className="fw-bold mb-0">Manage Products</h5>
                  <button className="btn btn-primary" onClick={() => openProductModal()}>
                    <FiPlus className="me-2" /> Add Product
                  </button>
                </div>
                
                <div className="table-responsive">
                  <table className="table table-hover align-middle">
                    <thead className="table-light">
                      <tr>
                        <th>Product</th>
                        <th>Category</th>
                        <th>Price</th>
                        <th>Stock</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {products.map(p => (
                        <tr key={p._id}>
                          <td>
                            <div className="d-flex align-items-center gap-3">
                              <img src={p.mainImg} alt={p.title} className="rounded" style={{ width: '40px', height: '40px', objectFit: 'cover' }} />
                              <span className="fw-medium text-truncate" style={{ maxWidth: '200px' }}>{p.title}</span>
                            </div>
                          </td>
                          <td><span className="badge bg-secondary">{p.category}</span></td>
                          <td>₹{p.price.toLocaleString()}</td>
                          <td>
                            <span className={`badge ${p.stock > 10 ? 'bg-success' : p.stock > 0 ? 'bg-warning' : 'bg-danger'}`}>
                              {p.stock}
                            </span>
                          </td>
                          <td>
                            <button className="btn btn-sm btn-outline-primary me-2" onClick={() => openProductModal(p)}>
                              <FiEdit />
                            </button>
                            <button className="btn btn-sm btn-outline-danger" onClick={() => handleDeleteProduct(p._id)}>
                              <FiTrash2 />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* --- Orders Tab --- */}
            {activeTab === 'orders' && (
              <div className="p-4">
                <h5 className="fw-bold mb-4">Manage Orders</h5>

                <div className="d-flex gap-3 align-items-center mb-3 flex-wrap">
                  <div className="d-flex align-items-center gap-2">
                    <span className="text-muted small">Payment Filter:</span>
                    <select
                      className="form-select form-select-sm"
                      value={paymentFilter}
                      onChange={(e) => setPaymentFilter(e.target.value)}
                      style={{ width: 160 }}
                    >
                      <option value="all">All</option>
                      <option value="Paid">Paid</option>
                      <option value="Pending">Pending</option>
                      <option value="Failed">Failed</option>
                    </select>
                  </div>
                </div>

                <div className="table-responsive">
                  <table className="table table-hover align-middle">
                    <thead className="table-light">
                      <tr>
                        <th>Order ID</th>
                        <th>Customer</th>
                        <th>Date</th>
                        <th>Amount</th>
                        <th>Payment Method</th>
                        <th>Payment Status</th>
                        <th>Stripe Session ID</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders
                        .filter((o) => (paymentFilter === 'all' ? true : o.paymentStatus === paymentFilter))
                        .map((o) => (
                          <tr key={o._id}>
                            <td className="fw-medium">#{o._id.substring(0, 8).toUpperCase()}</td>
                            <td>
                              <div>{o.name}</div>
                              <div className="small text-muted">{o.email}</div>
                            </td>
                            <td>{new Date(o.createdAt).toLocaleDateString()}</td>
                            <td className="fw-bold">₹{o.totalAmount.toLocaleString()}</td>
                            <td>
                              <span className={`badge ${o.paymentMethod === 'STRIPE' ? 'bg-primary' : 'bg-secondary'}`}
                              >
                                {o.paymentMethod}
                              </span>
                            </td>
                            <td>
                              <span className={`badge ${
                                o.paymentStatus === 'Paid'
                                  ? 'bg-success'
                                  : o.paymentStatus === 'Failed'
                                    ? 'bg-danger'
                                    : 'bg-warning text-dark'
                              }`}>
                                {o.paymentStatus}
                              </span>
                            </td>
                            <td className="small" style={{ maxWidth: 220 }}>
                              <span className="text-truncate d-block" title={o.stripeSessionId || ''}>
                                {o.stripeSessionId ? o.stripeSessionId.substring(0, 12) + '…' : '—'}
                              </span>
                            </td>
                            <td>
                              <span className={`badge ${
                                o.orderStatus === 'Delivered'
                                  ? 'bg-success'
                                  : o.orderStatus === 'Cancelled'
                                    ? 'bg-danger'
                                    : o.orderStatus === 'Shipped'
                                      ? 'bg-primary'
                                      : 'bg-warning text-dark'
                              }`}>
                                {o.orderStatus}
                              </span>
                            </td>
                            <td>
                              <select
                                className="form-select form-select-sm"
                                value={o.orderStatus}
                                onChange={(e) => handleStatusChange(o._id, e.target.value)}
                                disabled={o.orderStatus === 'Delivered' || o.orderStatus === 'Cancelled'}
                              >
                                <option value="Order Placed">Order Placed</option>
                                <option value="Processing">Processing</option>
                                <option value="Shipped">Shipped</option>
                                <option value="Delivered">Delivered</option>
                                <option value="Cancelled">Cancelled</option>
                              </select>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* --- Users Tab --- */}
            {activeTab === 'users' && (
              <div className="p-4">
                <h5 className="fw-bold mb-4">Manage Users</h5>
                <div className="table-responsive">
                  <table className="table table-hover align-middle">
                    <thead className="table-light">
                      <tr>
                        <th>Username</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Joined Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map(u => (
                        <tr key={u._id}>
                          <td className="fw-medium">
                            <div className="d-flex align-items-center gap-2">
                              <div className="avatar-sm bg-light text-primary rounded-circle d-flex align-items-center justify-content-center fw-bold" style={{ width: '32px', height: '32px' }}>
                                {u.username.charAt(0).toUpperCase()}
                              </div>
                              {u.username}
                            </div>
                          </td>
                          <td>{u.email}</td>
                          <td>
                            <span className={`badge ${u.usertype === 'ADMIN' ? 'bg-danger' : 'bg-primary'}`}>
                              {u.usertype}
                            </span>
                          </td>
                          <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* --- Overview Tab --- */}
            {activeTab === 'dashboard' && (
              <div className="p-4">
                <div className="row g-4">
                  <div className="col-lg-6">
                    <div className="card border shadow-none rounded-4 h-100">
                      <div className="card-header bg-white border-bottom p-3">
                        <h6 className="fw-bold mb-0">Recent Orders</h6>
                      </div>
                      <div className="card-body p-0">
                        <div className="list-group list-group-flush rounded-bottom-4">
                          {orders.slice(0, 5).map(o => (
                            <div key={o._id} className="list-group-item p-3 d-flex justify-content-between align-items-center">
                              <div>
                                <div className="fw-medium">{o.name}</div>
                                <div className="small text-muted">{new Date(o.createdAt).toLocaleDateString()}</div>
                              </div>
                              <div className="text-end">
                                <div className="fw-bold">₹{o.totalAmount.toLocaleString()}</div>
                                <span className="badge bg-light text-dark border">{o.orderStatus}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="col-lg-6">
                    <div className="card border shadow-none rounded-4 h-100">
                      <div className="card-header bg-white border-bottom p-3">
                        <h6 className="fw-bold mb-0">Low Stock Products</h6>
                      </div>
                      <div className="card-body p-0">
                        <div className="list-group list-group-flush rounded-bottom-4">
                          {products.filter(p => p.stock < 10).slice(0, 5).map(p => (
                            <div key={p._id} className="list-group-item p-3 d-flex justify-content-between align-items-center">
                              <div className="d-flex align-items-center gap-3">
                                <img src={p.mainImg} alt={p.title} className="rounded" style={{ width: '40px', height: '40px', objectFit: 'cover' }} />
                                <div>
                                  <div className="fw-medium text-truncate" style={{ maxWidth: '200px' }}>{p.title}</div>
                                  <div className="small text-muted">{p.category}</div>
                                </div>
                              </div>
                              <span className={`badge ${p.stock === 0 ? 'bg-danger' : 'bg-warning text-dark'}`}>
                                {p.stock} left
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Product Modal */}
      {showProductModal && (
        <>
          <div className="modal-backdrop fade show"></div>
          <div className="modal fade show d-block" tabIndex="-1">
            <div className="modal-dialog modal-lg modal-dialog-centered">
              <div className="modal-content border-0 shadow rounded-4">
                <div className="modal-header border-bottom">
                  <h5 className="modal-title fw-bold">{editingProduct ? 'Edit Product' : 'Add New Product'}</h5>
                  <button type="button" className="btn-close" onClick={() => setShowProductModal(false)}></button>
                </div>
                <form onSubmit={handleProductSubmit}>
                  <div className="modal-body p-4">
                    <div className="row g-3">
                      <div className="col-md-12">
                        <label className="form-label fw-bold small">Product Title</label>
                        <input type="text" className="form-control" name="title" value={productForm.title} onChange={handleProductChange} required />
                      </div>
                      <div className="col-md-12">
                        <label className="form-label fw-bold small">Description</label>
                        <textarea className="form-control" name="description" rows="3" value={productForm.description} onChange={handleProductChange} required></textarea>
                      </div>
                      <div className="col-md-12">
                        <label className="form-label fw-bold small">Image URL</label>
                        <input type="url" className="form-control" name="mainImg" value={productForm.mainImg} onChange={handleProductChange} required />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label fw-bold small">Category</label>
                        <input type="text" className="form-control" name="category" value={productForm.category} onChange={handleProductChange} required />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label fw-bold small">Gender</label>
                        <select className="form-select" name="gender" value={productForm.gender} onChange={handleProductChange}>
                          <option value="Men">Men</option>
                          <option value="Women">Women</option>
                          <option value="Unisex">Unisex</option>
                          <option value="Kids">Kids</option>
                        </select>
                      </div>
                      <div className="col-md-4">
                        <label className="form-label fw-bold small">Price (₹)</label>
                        <input type="number" className="form-control" name="price" value={productForm.price} onChange={handleProductChange} required min="0" />
                      </div>
                      <div className="col-md-4">
                        <label className="form-label fw-bold small">Discount (%)</label>
                        <input type="number" className="form-control" name="discount" value={productForm.discount} onChange={handleProductChange} min="0" max="100" />
                      </div>
                      <div className="col-md-4">
                        <label className="form-label fw-bold small">Stock Quantity</label>
                        <input type="number" className="form-control" name="stock" value={productForm.stock} onChange={handleProductChange} required min="0" />
                      </div>
                    </div>
                  </div>
                  <div className="modal-footer border-top">
                    <button type="button" className="btn btn-light" onClick={() => setShowProductModal(false)}>Cancel</button>
                    <button type="submit" className="btn btn-primary">{editingProduct ? 'Update Product' : 'Create Product'}</button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminDashboard;
