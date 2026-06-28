import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getProducts } from '../services/api';
import ProductCard from '../components/ProductCard';
import Loader from '../components/Loader';
import { FiArrowRight, FiTruck, FiShield, FiRefreshCw, FiHeadphones } from 'react-icons/fi';

const Home = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [latestProducts, setLatestProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const { data } = await getProducts({ limit: 8 });
        setLatestProducts(data.products || []);
        // Featured = top discounted products
        const sorted = [...(data.products || [])].sort((a, b) => b.discount - a.discount);
        setFeaturedProducts(sorted.slice(0, 4));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const categories = [
    { name: 'Footwear', icon: '👟', color: '#6c5ce7' },
    { name: 'T-Shirts', icon: '👕', color: '#00b894' },
    { name: 'Jackets', icon: '🧥', color: '#e17055' },
    { name: 'Dresses', icon: '👗', color: '#fd79a8' },
    { name: 'Accessories', icon: '🕶️', color: '#0984e3' },
    { name: 'Activewear', icon: '🏃', color: '#00cec9' },
  ];

  if (loading) return <Loader />;

  return (
    <div className="home-page">
      {/* Hero Banner */}
      <section className="hero-section">
        <div className="hero-bg-shapes">
          <div className="hero-shape hero-shape-1"></div>
          <div className="hero-shape hero-shape-2"></div>
          <div className="hero-shape hero-shape-3"></div>
        </div>
        <div className="container">
          <div className="row align-items-center min-vh-75">
            <div className="col-lg-6">
              <div className="hero-content">
                <span className="hero-badge">🔥 New Collection 2026</span>
                <h1 className="hero-title">
                  Discover Your <br />
                  <span className="gradient-text">Perfect Style</span>
                </h1>
                <p className="hero-subtitle">
                  Explore premium fashion with unbeatable prices. 
                  From streetwear to formal — we've got your style covered.
                </p>
                <div className="d-flex gap-3 flex-wrap">
                  <Link to="/products" className="btn btn-hero-primary">
                    Shop Now <FiArrowRight className="ms-2" />
                  </Link>
                  <Link to="/products?category=Footwear" className="btn btn-hero-outline">
                    Trending
                  </Link>
                </div>
              </div>
            </div>
            <div className="col-lg-6 d-none d-lg-block">
              <div className="hero-visual">
                <div className="hero-card hero-card-1">
                  <img src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400" alt="Fashion" />
                </div>
                <div className="hero-card hero-card-2">
                  <img src="https://images.unsplash.com/photo-1483985988355-763728e1935b?w=400" alt="Shopping" />
                </div>
                <div className="hero-floating-tag">Up to 30% OFF</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Bar */}
      <section className="features-bar">
        <div className="container">
          <div className="row g-3">
            {[
              { icon: <FiTruck />, title: 'Free Shipping', desc: 'On orders over ₹999' },
              { icon: <FiShield />, title: 'Secure Payment', desc: '100% protected' },
              { icon: <FiRefreshCw />, title: 'Easy Returns', desc: '30-day policy' },
              { icon: <FiHeadphones />, title: '24/7 Support', desc: 'Here to help' },
            ].map((feat, i) => (
              <div key={i} className="col-6 col-md-3">
                <div className="feature-card">
                  <div className="feature-icon">{feat.icon}</div>
                  <h6>{feat.title}</h6>
                  <p>{feat.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-5">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Shop by Category</h2>
            <p className="section-subtitle">Find exactly what you're looking for</p>
          </div>
          <div className="row g-3">
            {categories.map((cat, i) => (
              <div key={i} className="col-4 col-md-2">
                <Link to={`/products?category=${cat.name}`} className="category-card" style={{ '--cat-color': cat.color }}>
                  <span className="category-icon">{cat.icon}</span>
                  <span className="category-name">{cat.name}</span>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      {featuredProducts.length > 0 && (
        <section className="py-5 bg-section-alt">
          <div className="container">
            <div className="section-header">
              <h2 className="section-title">🔥 Hot Deals</h2>
              <Link to="/products" className="section-link">
                View All <FiArrowRight />
              </Link>
            </div>
            <div className="row g-4">
              {featuredProducts.map((product) => (
                <div key={product._id} className="col-6 col-md-3">
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Latest Products */}
      <section className="py-5">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Latest Arrivals</h2>
            <Link to="/products" className="section-link">
              View All <FiArrowRight />
            </Link>
          </div>
          <div className="row g-4">
            {latestProducts.map((product) => (
              <div key={product._id} className="col-6 col-md-3">
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="cta-section">
        <div className="container text-center">
          <h2 className="cta-title">Ready to Upgrade Your Wardrobe?</h2>
          <p className="cta-subtitle">Join thousands of happy customers shopping with ShopEZ</p>
          <Link to="/register" className="btn btn-hero-primary btn-lg">
            Get Started <FiArrowRight className="ms-2" />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;
