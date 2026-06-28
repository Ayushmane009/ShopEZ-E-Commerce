import { Link } from 'react-router-dom';
import { FiMail, FiPhone, FiMapPin, FiGithub, FiTwitter, FiInstagram } from 'react-icons/fi';

const Footer = () => {
  return (
    <footer className="footer-main">
      <div className="container">
        <div className="row g-4 py-5">
          <div className="col-lg-4 col-md-6">
            <h5 className="footer-brand">
              <span className="brand-gradient">Shop</span>
              <span className="brand-accent">EZ</span>
            </h5>
            <p className="text-secondary mt-3">
              Your one-stop destination for premium fashion and lifestyle products.
              Discover quality, style, and unbeatable prices.
            </p>
            <div className="d-flex gap-3 mt-3">
              <a href="https://github.com/Ayushmane009/" className="footer-social-link" aria-label="GitHub"><FiGithub size={18} /></a>
              <a href="https://x.com/home" className="footer-social-link" aria-label="Twitter"><FiTwitter size={18} /></a>
              <a href="#" className="footer-social-link" aria-label="Instagram"><FiInstagram size={18} /></a>
            </div>
          </div>
          <div className="col-lg-2 col-md-6">
            <h6 className="footer-heading">Quick Links</h6>
            <ul className="list-unstyled footer-links">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/products">Products</Link></li>
              <li><Link to="/cart">Cart</Link></li>
              <li><Link to="/orders">Orders</Link></li>
            </ul>
          </div>
          <div className="col-lg-3 col-md-6">
            <h6 className="footer-heading">Categories</h6>
            <ul className="list-unstyled footer-links">
              <li><Link to="/products?category=Footwear">Footwear</Link></li>
              <li><Link to="/products?category=T-Shirts">T-Shirts</Link></li>
              <li><Link to="/products?category=Jackets">Jackets</Link></li>
              <li><Link to="/products?category=Accessories">Accessories</Link></li>
            </ul>
          </div>
          <div className="col-lg-3 col-md-6">
            <h6 className="footer-heading">Contact Us</h6>
            <ul className="list-unstyled footer-links footer-contact">
              <li><FiMapPin size={14} /> <span>123 Fashion Street, Mumbai</span></li>
              <li><FiPhone size={14} /> <span>+91 98765 43210</span></li>
              <li><FiMail size={14} /> <span>support@shopez.com</span></li>
            </ul>
          </div>
        </div>
        <hr className="footer-divider" />
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-center py-3">
          <p className="text-secondary mb-0 small">
            &copy; {new Date().getFullYear()} ShopEZ. All rights reserved.
          </p>
          <p className="text-secondary mb-0 small">
            Built with ❤️ using MERN Stack
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
