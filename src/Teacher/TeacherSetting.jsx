import React, { useState, useEffect } from 'react';
import TeacherSidebar from './TeacherSidebar';
import './TeacherSetting.css';
import { FaUserTie, FaLock } from 'react-icons/fa';
import axios from 'axios'; // Import axios for making HTTP requests

const TeacherSetting = () => {
  // State variables for account information
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');

  // State variables for password change
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  // State variables for messages and errors
  const [message, setMessage] = useState(''); // For success messages
  const [error, setError] = useState('');     // For error messages
  const [isTokenPresent, setIsTokenPresent] = useState(false); // To indicate if a token exists

  // Effect hook to fetch initial teacher data when the component mounts
  useEffect(() => {
    const fetchTeacherData = async () => {
      try {
        // Retrieve the authentication token from localStorage
        // Assuming the token is stored with the key 'token' (consistent with AdminLogin/Setting)
        const token = localStorage.getItem('token');
        console.log('--- TEACHER SETTING.JSX DEBUGGING: Token from localStorage on mount ---');
        console.log('Retrieved Token:', token);

        if (token) {
          setIsTokenPresent(true);
        } else {
          setIsTokenPresent(false);
          setError('User not authenticated. Please log in as a teacher.');
          return; // Stop execution if no token is found
        }
        console.log('--------------------------------------------------');

        // Make an API call to fetch the teacher's profile data
        const response = await axios.get('http://localhost:3000/api/v1/teacher/profile', {
          headers: {
            Authorization: `Bearer ${token}`, // Include the token in the Authorization header
          },
        });

        // Set the state with the fetched data
        setFullName(response.data.fullName || ''); // Assuming 'fullName' is returned
        setEmail(response.data.email || '');       // Assuming 'email' is returned
        setMessage('Teacher data loaded successfully.');
      } catch (err) {
        console.error('Error fetching teacher data:', err);
        // Handle different types of errors from the API
        if (err.response && err.response.data && err.response.data.message) {
          setError(err.response.data.message);
        } else {
          setError('Failed to fetch teacher data. Please try again.');
        }
      }
    };

    fetchTeacherData(); // Call the function to fetch data
  }, []); // Empty dependency array ensures this runs only once on mount

  // Function to handle saving changes (profile and/or password)
  const handleSaveChanges = async () => {
    setMessage(''); // Clear previous messages
    setError('');   // Clear previous errors

    // Client-side validation for password change
    if (newPassword || currentPassword || confirmNewPassword) { // Only proceed if password fields have input
      if (newPassword !== confirmNewPassword) {
        setError('New password and confirm password do not match.');
        return;
      }

      if (newPassword.length < 6) {
        setError('New password must be at least 6 characters long.');
        return;
      }

      if (!currentPassword) {
        setError('Current password is required to change password.');
        return;
      }

      try {
        const token = localStorage.getItem('token'); // Get the token again for the request
        if (!token) {
          setError('User not authenticated. Please log in as a teacher.');
          return;
        }

        // Make API call to change password
        const passwordChangeResponse = await axios.put(
          'http://localhost:5000/api/teachers/change-password',
          {
            currentPassword,
            newPassword,
          },
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setMessage(passwordChangeResponse.data.message || 'Password changed successfully!');
        // Clear password fields on success
        setCurrentPassword('');
        setNewPassword('');
        setConfirmNewPassword('');
      } catch (err) {
        console.error('Error changing teacher password:', err);
        if (err.response && err.response.data && err.response.data.message) {
          setError(err.response.data.message);
        } else {
          setError('An unexpected error occurred during password change. Please try again.');
        }
        return; // Stop if password change failed
      }
    }

    // --- Optional: Handle Full Name and Email Update ---
    // This part is commented out by default, similar to Setting.jsx,
    // but you can uncomment and adjust it if you want to allow teachers
    // to update their name/email from this form.
    // You would need a corresponding PUT /api/teachers/profile endpoint on the backend.
    /*
    if (fullName || email) { // Check if name or email fields have been changed
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                setError('User not authenticated. Please log in.');
                return;
            }
            await axios.put(
                'http://localhost:5000/api/teachers/profile', // This endpoint needs to be handled by updateTeacherProfile
                { fullName, email },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setMessage(prev => prev ? prev + ' And profile updated successfully!' : 'Profile updated successfully!');
        } catch (err) {
            console.error('Error updating teacher profile:', err);
            if (err.response && err.response.data && err.response.data.message) {
                setError(err.response.data.message);
            } else {
                setError('An unexpected error occurred during profile update. Please try again.');
            }
        }
    }
    */

    // If no password change was attempted and no profile update was enabled/triggered
    if (!newPassword && !currentPassword && !confirmNewPassword && !fullName && !email) {
        setMessage('No changes detected.');
    }
  };

  return (
    <div className="teacher-setting-container">
      <TeacherSidebar isMobile={false} showMobileMenu={false} />

      <div className="settings-content">
        <div className="settings-inner">
          <h2>Settings</h2>
          {/* Display messages */}
          {message && <p className="success-message" style={{ color: 'green', marginBottom: '10px' }}>{message}</p>}
          {error && <p className="error-message" style={{ color: 'red', marginBottom: '10px' }}>{error}</p>}
          {!isTokenPresent && (
             <p style={{ color: 'orange', fontSize: '0.9em', marginBottom: '10px' }}>
               Warning: No authentication token found. Please ensure you are logged in.
             </p>
           )}
          <div className="settings-card">
            
            <div className="section-header">
              <FaUserTie className="section-icon" />
              <h3>Account Information</h3>
            </div>

            <div className="form-group">
              <label>Full Name</label>
              <input
                type="text"
                placeholder="Enter your full name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                // Consider making this readOnly if name is not editable from here
                // readOnly
              />
            </div>

            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                // Consider making this readOnly if email is not editable from here
                // readOnly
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
                required // Make this field mandatory for password change
              />
            </div>

            <div className="form-group">
              <label>New Password</label>
              <input
                type="password"
                placeholder="Enter new password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required // Make this field mandatory
              />
            </div>

            <div className="form-group">
              <label>Confirm New Password</label>
              <input
                type="password"
                placeholder="Confirm new password"
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                required // Make this field mandatory
              />
            </div>

            <hr />

            <button className="save-button" onClick={handleSaveChanges}>Save Changes</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherSetting;
