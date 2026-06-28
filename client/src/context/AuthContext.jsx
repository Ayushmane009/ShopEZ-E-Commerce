import { createContext, useContext, useState, useEffect } from 'react';
import { loginUser, registerUser, getProfile } from '../services/api';
import { toast } from 'react-toastify';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('shopez_token'));
  const [loading, setLoading] = useState(true);

  // Load user on mount if token exists
  useEffect(() => {
    const loadUser = async () => {
      if (token) {
        try {
          const { data } = await getProfile();
          setUser(data);
        } catch (err) {
          localStorage.removeItem('shopez_token');
          localStorage.removeItem('shopez_user');
          setToken(null);
          setUser(null);
        }
      }
      setLoading(false);
    };
    loadUser();
  }, [token]);

  const login = async (email, password) => {
    try {
      const { data } = await loginUser({ email, password });
      localStorage.setItem('shopez_token', data.token);
      localStorage.setItem('shopez_user', JSON.stringify(data));
      setToken(data.token);
      setUser(data);
      toast.success('Logged in successfully!');
      return { success: true, data };
    } catch (err) {
      const message = err.message || 'Login failed';
      toast.error(message);
      return { success: false, message };
    }
  };

  const register = async (username, email, password) => {
    try {
      const { data } = await registerUser({ username, email, password });
      localStorage.setItem('shopez_token', data.token);
      localStorage.setItem('shopez_user', JSON.stringify(data));
      setToken(data.token);
      setUser(data);
      toast.success('Account created successfully!');
      return { success: true, data };
    } catch (err) {
      const message = err.message || 'Registration failed';
      toast.error(message);
      return { success: false, message };
    }
  };

  const logout = () => {
    localStorage.removeItem('shopez_token');
    localStorage.removeItem('shopez_user');
    setToken(null);
    setUser(null);
    toast.info('Logged out successfully');
  };

  const value = {
    user,
    token,
    loading,
    login,
    register,
    logout,
    isAuthenticated: !!user,
    isAdmin: user?.usertype === 'ADMIN',
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContext;
