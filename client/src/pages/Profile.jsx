import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { updateProfile } from '../services/api';
import { toast } from 'react-toastify';
import { FiUser, FiMail, FiLock } from 'react-icons/fi';

const Profile = () => {
  const { user } = useAuth();
  
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const [editMode, setEditMode] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        username: user.username || '',
        email: user.email || '',
        password: '',
        confirmPassword: ''
      });
    }
  }, [user]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.password && formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    const updateData = {
      username: formData.username,
      email: formData.email,
    };

    if (formData.password) {
      updateData.password = formData.password;
    }

    try {
      setLoading(true);
      await updateProfile(updateData);
      toast.success('Profile updated successfully');
      setEditMode(false);
      // Clean password fields
      setFormData(prev => ({ ...prev, password: '', confirmPassword: '' }));
    } catch (err) {
      toast.error(err.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="profile-page py-5 min-vh-75">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-8">
            <h1 className="page-title mb-4">My Profile</h1>
            
            <div className="card shadow-sm border-0 rounded-4">
              <div className="card-header bg-white p-4 border-bottom d-flex justify-content-between align-items-center">
                <div className="d-flex align-items-center gap-3">
                  <div className="avatar-circle bg-primary text-white fs-3 d-flex align-items-center justify-content-center fw-bold" style={{ width: '60px', height: '60px', borderRadius: '50%' }}>
                    {user?.username?.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h4 className="mb-0 fw-bold">{user?.username}</h4>
                    <span className={`badge ${user?.usertype === 'ADMIN' ? 'bg-danger' : 'bg-primary'} mt-1`}>
                      {user?.usertype}
                    </span>
                  </div>
                </div>
                <button 
                  className={`btn ${editMode ? 'btn-outline-secondary' : 'btn-primary'}`}
                  onClick={() => setEditMode(!editMode)}
                >
                  {editMode ? 'Cancel Edit' : 'Edit Profile'}
                </button>
              </div>

              <div className="card-body p-4 p-md-5 bg-light">
                <form onSubmit={handleSubmit}>
                  <div className="row g-4">
                    <div className="col-md-6">
                      <label className="form-label text-muted small fw-bold">Username</label>
                      <div className="input-group">
                        <span className="input-group-text bg-white"><FiUser /></span>
                        <input 
                          type="text" 
                          className="form-control" 
                          name="username"
                          value={formData.username}
                          onChange={handleChange}
                          disabled={!editMode}
                          required
                        />
                      </div>
                    </div>

                    <div className="col-md-6">
                      <label className="form-label text-muted small fw-bold">Email Address</label>
                      <div className="input-group">
                        <span className="input-group-text bg-white"><FiMail /></span>
                        <input 
                          type="email" 
                          className="form-control" 
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          disabled={!editMode}
                          required
                        />
                      </div>
                    </div>

                    {editMode && (
                      <>
                        <div className="col-12 mt-4 pt-3 border-top">
                          <h6 className="fw-bold mb-3">Change Password (Optional)</h6>
                        </div>
                        <div className="col-md-6">
                          <label className="form-label text-muted small fw-bold">New Password</label>
                          <div className="input-group">
                            <span className="input-group-text bg-white"><FiLock /></span>
                            <input 
                              type="password" 
                              className="form-control" 
                              name="password"
                              placeholder="Leave blank to keep same"
                              value={formData.password}
                              onChange={handleChange}
                              minLength="6"
                            />
                          </div>
                        </div>

                        <div className="col-md-6">
                          <label className="form-label text-muted small fw-bold">Confirm New Password</label>
                          <div className="input-group">
                            <span className="input-group-text bg-white"><FiLock /></span>
                            <input 
                              type="password" 
                              className="form-control" 
                              name="confirmPassword"
                              placeholder="Confirm new password"
                              value={formData.confirmPassword}
                              onChange={handleChange}
                            />
                          </div>
                        </div>
                      </>
                    )}
                  </div>

                  {editMode && (
                    <div className="text-end mt-5">
                      <button 
                        type="submit" 
                        className="btn btn-primary px-5 py-2 fw-bold"
                        disabled={loading}
                      >
                        {loading ? 'Saving...' : 'Save Changes'}
                      </button>
                    </div>
                  )}
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
