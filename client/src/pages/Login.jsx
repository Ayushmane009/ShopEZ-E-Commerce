import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiMail, FiLock } from 'react-icons/fi';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  
  const from = location.state?.from || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const result = await login(email, password);
    setLoading(false);
    
    if (result.success) {
      // Redirect to previous page or home, but admin goes to dashboard
      if (result.data.usertype === 'ADMIN') {
        navigate('/admin');
      } else {
        navigate(from);
      }
    }
  };

  return (
    <div className="auth-page py-5 min-vh-75 d-flex align-items-center">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-6 col-lg-5">
            <div className="auth-card p-4 p-md-5 bg-white rounded-4 shadow border">
              <div className="text-center mb-4">
                <h2 className="fw-bold mb-2">Welcome Back</h2>
                <p className="text-secondary">Please enter your details to sign in</p>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="mb-3 relative-icon-input">
                  <label className="form-label text-muted small fw-bold">Email Address</label>
                  <div className="input-group">
                    <span className="input-group-text bg-light border-end-0"><FiMail /></span>
                    <input 
                      type="email" 
                      className="form-control border-start-0 bg-light" 
                      placeholder="Enter your email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="mb-4 relative-icon-input">
                  <div className="d-flex justify-content-between">
                    <label className="form-label text-muted small fw-bold">Password</label>
                  </div>
                  <div className="input-group">
                    <span className="input-group-text bg-light border-end-0"><FiLock /></span>
                    <input 
                      type="password" 
                      className="form-control border-start-0 bg-light" 
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <button 
                  type="submit" 
                  className="btn btn-primary w-100 py-2 mb-4 fw-bold"
                  disabled={loading}
                >
                  {loading ? 'Signing in...' : 'Sign In'}
                </button>

                <p className="text-center text-secondary mb-0">
                  Don't have an account? <Link to="/register" className="text-primary fw-bold text-decoration-none">Sign Up</Link>
                </p>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
