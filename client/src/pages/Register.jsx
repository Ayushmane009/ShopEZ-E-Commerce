import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiUser, FiMail, FiLock } from 'react-icons/fi';

const Register = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    
    setLoading(true);
    const result = await register(formData.username, formData.email, formData.password);
    setLoading(false);
    
    if (result.success) {
      navigate('/');
    }
  };

  return (
    <div className="auth-page py-5 min-vh-75 d-flex align-items-center">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-6 col-lg-5">
            <div className="auth-card p-4 p-md-5 bg-white rounded-4 shadow border">
              <div className="text-center mb-4">
                <h2 className="fw-bold mb-2">Create Account</h2>
                <p className="text-secondary">Join ShopEZ and start shopping today</p>
              </div>

              {error && <div className="alert alert-danger py-2">{error}</div>}

              <form onSubmit={handleSubmit}>
                <div className="mb-3 relative-icon-input">
                  <label className="form-label text-muted small fw-bold">Username</label>
                  <div className="input-group">
                    <span className="input-group-text bg-light border-end-0"><FiUser /></span>
                    <input 
                      type="text" 
                      className="form-control border-start-0 bg-light" 
                      name="username"
                      placeholder="Choose a username"
                      value={formData.username}
                      onChange={handleChange}
                      required
                      minLength="3"
                    />
                  </div>
                </div>

                <div className="mb-3 relative-icon-input">
                  <label className="form-label text-muted small fw-bold">Email Address</label>
                  <div className="input-group">
                    <span className="input-group-text bg-light border-end-0"><FiMail /></span>
                    <input 
                      type="email" 
                      className="form-control border-start-0 bg-light" 
                      name="email"
                      placeholder="Enter your email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="mb-3 relative-icon-input">
                  <label className="form-label text-muted small fw-bold">Password</label>
                  <div className="input-group">
                    <span className="input-group-text bg-light border-end-0"><FiLock /></span>
                    <input 
                      type="password" 
                      className="form-control border-start-0 bg-light" 
                      name="password"
                      placeholder="Create a password (min 6 chars)"
                      value={formData.password}
                      onChange={handleChange}
                      required
                      minLength="6"
                    />
                  </div>
                </div>
                
                <div className="mb-4 relative-icon-input">
                  <label className="form-label text-muted small fw-bold">Confirm Password</label>
                  <div className="input-group">
                    <span className="input-group-text bg-light border-end-0"><FiLock /></span>
                    <input 
                      type="password" 
                      className="form-control border-start-0 bg-light" 
                      name="confirmPassword"
                      placeholder="Confirm your password"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <button 
                  type="submit" 
                  className="btn btn-primary w-100 py-2 mb-4 fw-bold"
                  disabled={loading}
                >
                  {loading ? 'Creating Account...' : 'Sign Up'}
                </button>

                <p className="text-center text-secondary mb-0">
                  Already have an account? <Link to="/login" className="text-primary fw-bold text-decoration-none">Sign In</Link>
                </p>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
