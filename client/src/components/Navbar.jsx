import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useState } from 'react';
import { FiShoppingCart, FiUser, FiLogOut, FiMenu, FiX, FiShield } from 'react-icons/fi';

const Navbar = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMobileOpen(false);
  };

  return (
    <nav className="navbar navbar-expand-lg sticky-top navbar-main">
      <div className="container">
        <Link className="navbar-brand fw-bold" to="/">
          <span className="brand-gradient">Shop</span>
          <span className="brand-accent">EZ</span>
        </Link>

        <div className="d-flex align-items-center gap-3 d-lg-none">
          {isAuthenticated && (
            <Link to="/cart" className="nav-icon-btn position-relative">
              <FiShoppingCart size={20} />
              {cartCount > 0 && (
                <span className="cart-badge">{cartCount}</span>
              )}
            </Link>
          )}
          <button
            className="navbar-toggler border-0"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle navigation"
          >
            {mobileOpen ? <FiX size={24} /> : <FiMenu size={24} />}
          </button>
        </div>

        <div className={`collapse navbar-collapse ${mobileOpen ? 'show' : ''}`}>
          <ul className="navbar-nav mx-auto mb-2 mb-lg-0">
            <li className="nav-item">
              <Link className="nav-link" to="/" onClick={() => setMobileOpen(false)}>Home</Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link" to="/products" onClick={() => setMobileOpen(false)}>Products</Link>
            </li>
            {isAuthenticated && (
              <li className="nav-item">
                <Link className="nav-link" to="/orders" onClick={() => setMobileOpen(false)}>Orders</Link>
              </li>
            )}
            {isAdmin && (
              <li className="nav-item">
                <Link className="nav-link nav-admin-link" to="/admin" onClick={() => setMobileOpen(false)}>
                  <FiShield size={14} className="me-1" />
                  Dashboard
                </Link>
              </li>
            )}
          </ul>

          <div className="d-flex align-items-center gap-3">
            {isAuthenticated ? (
              <>
                <Link to="/cart" className="nav-icon-btn position-relative d-none d-lg-flex">
                  <FiShoppingCart size={20} />
                  {cartCount > 0 && (
                    <span className="cart-badge">{cartCount}</span>
                  )}
                </Link>
                <Link to="/profile" className="nav-icon-btn" onClick={() => setMobileOpen(false)}>
                  <FiUser size={20} />
                  <span className="d-lg-none ms-2">{user?.username}</span>
                </Link>
                <button className="btn btn-outline-light btn-sm nav-logout-btn" onClick={handleLogout}>
                  <FiLogOut size={16} className="me-1" />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-outline-light btn-sm" onClick={() => setMobileOpen(false)}>
                  Login
                </Link>
                <Link to="/register" className="btn btn-primary btn-sm nav-register-btn" onClick={() => setMobileOpen(false)}>
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
