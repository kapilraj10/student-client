import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import './Setting.css';
import { FaUser, FaLock } from 'react-icons/fa';
import axios from 'axios';

const Setting = () => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isTokenPresent, setIsTokenPresent] = useState(false);

  // Fetch user data on component mount
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const token = localStorage.getItem('token');
        
        if (!token) {
          setIsTokenPresent(false);
          setError('User not authenticated. Please log in.');
          return;
        }
        
        setIsTokenPresent(true);

        const response = await axios.get('http://localhost:3000/api/v1/admin/profile', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
        
        setFullName(response.data.fullName || '');
        setEmail(response.data.email || '');
        setMessage('User data loaded successfully.');
      } catch (err) {
        console.error('Error fetching user data:', err);
        if (err.response) {
          setError(err.response.data.message || 
                   err.response.data.error || 
                   'Failed to fetch user data');
        } else {
          setError('Network error. Please check your connection.');
        }
      }
    };
    
    fetchUserData();
  }, []);

  const handleSaveChanges = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setError('User not authenticated. Please log in.');
        return;
      }

      // Handle password change
      if (currentPassword || newPassword || confirmNewPassword) {
        if (!currentPassword || !newPassword || !confirmNewPassword) {
          setError('Please fill all password fields to change password.');
          return;
        }

        if (newPassword !== confirmNewPassword) {
          setError('New password and confirm password do not match.');
          return;
        }

        if (newPassword.length < 6) {
          setError('New password must be at least 6 characters long.');
          return;
        }

        const response = await axios.put(
          'http://localhost:3000/api/v1/admin/change-password',
          { currentPassword, newPassword },
          {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          }
        );

        setMessage(response.data.message || 'Password changed successfully!');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmNewPassword('');
      } else {
        setMessage('No changes detected.');
      }
    } catch (err) {
      console.error('Error:', err);
      if (err.response) {
        setError(err.response.data.message || 
                 err.response.data.error || 
                 'Operation failed');
      } else {
        setError('Network error. Please check your connection.');
      }
    }
  };

  return (
    <div className="teacher-setting-container">
      <Sidebar isMobile={false} showMobileMenu={false} />

      <div className="settings-content">
        <div className="settings-inner">
          <h2>Settings</h2>
          <div className="settings-card">
            <form onSubmit={handleSaveChanges}>
              <div className="section-header">
                <FaUser className="section-icon" />
                <h3>Account Information</h3>
              </div>

              <div className="form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  placeholder="Enter your full name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Email Address</label>
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <hr />

              <div className="section-header">
                <FaLock className="section-icon" />
                <h3>Security Settings</h3>
              </div>

              <div className="form-group">
                <label>Current Password</label>
                <input
                  type="password"
                  placeholder="Enter current password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>New Password</label>
                <input
                  type="password"
                  placeholder="Enter new password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Confirm New Password</label>
                <input
                  type="password"
                  placeholder="Confirm new password"
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                />
              </div>

              <hr />

              {message && <p className="success-message">{message}</p>}
              {error && <p className="error-message">{error}</p>}

              {!isTokenPresent && (
                <p className="token-warning">
                  Warning: No authentication token found. Please log in.
                </p>
              )}

              <button type="submit" className="save-button">
                Save Changes
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Setting;