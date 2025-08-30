import React, { useState, useEffect } from 'react';
import StudentSidebar from './StudentSidebar';
import './StudentSetting.css'; // Assuming your CSS file exists
import { FaUser, FaLock } from 'react-icons/fa';
import axios from 'axios'; // Import axios for making HTTP requests

const StudentSetting = () => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [rollNumber, setRollNumber] = useState(''); // Added to display/fetch rollNumber
  const [grade, setGrade] = useState(''); // Added to display/fetch grade
  const [phone, setPhone] = useState(''); // Added to display/fetch phone

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [message, setMessage] = useState(''); // To display success messages
  const [error, setError] = useState('');     // To display error messages
  const [isTokenPresent, setIsTokenPresent] = useState(false); // New state to track token presence

  // Fetch initial student data (full name, email, rollNumber, grade, phone) when the component mounts
  useEffect(() => {
    const fetchStudentData = async () => {
      try {
        // *** THIS IS THE CRUCIAL FIX ***
        // We retrieve the authentication token using the correct key 'authToken'
        // because StudentLogin.jsx sets it as 'authToken'.
        const token = localStorage.getItem('authToken'); // Correct key to retrieve token
        console.log('--- STUDENT SETTING.JSX DEBUGGING: Token from localStorage on mount ---');
        console.log('Retrieved Token:', token); // This should now show a token!

        if (token) {
          setIsTokenPresent(true);
        } else {
          setIsTokenPresent(false);
          setError('User not authenticated. Please log in as a student.');
          return; // Stop execution if no token is found
        }
        console.log('--------------------------------------------------');

        // Make an API call to fetch the student's profile data
        const response = await axios.get('http://localhost:3000/api/v1/student/profile', {
          headers: {
            Authorization: `Bearer ${token}`, // Include the token in the Authorization header
          },
        });

        // Set the state with the fetched data
        setFullName(response.data.name || ''); // Assuming 'name' is returned for full name
        setEmail(response.data.email || '');       // Assuming 'email' is returned
        setRollNumber(response.data.rollNumber || ''); // Fetch and set roll number
        setGrade(response.data.grade || '');           // Fetch and set grade
        setPhone(response.data.phone || '');           // Fetch and set phone

        setMessage('Student data loaded successfully.');
      } catch (err) {
        console.error('Error fetching student data:', err);
        // Handle different types of errors from the API
        if (err.response && err.response.data && err.response.data.message) {
          setError(err.response.data.message);
        } else {
          setError('Failed to fetch student data. Please try again.');
        }
        setIsTokenPresent(false); // Set to false if fetching fails (e.g., token expired)
      }
    };

    fetchStudentData(); // Call the function to fetch data
  }, []); // Empty dependency array ensures this runs only once on mount

  // Function to handle saving changes (profile and/or password)
  const handleSaveChanges = async () => {
    setMessage(''); // Clear previous messages
    setError('');   // Clear previous errors

    // *** THIS IS THE CRUCIAL FIX (again) ***
    // We retrieve the authentication token using the correct key 'authToken'
    const token = localStorage.getItem('authToken'); // Correct key to retrieve token
    if (!token) {
      setError('User not authenticated. Please log in as a student.');
      setIsTokenPresent(false);
      return;
    }

    let passwordChangeSuccessful = false;
    let profileUpdateSuccessful = false;

    // --- Handle Password Change ---
    // Only attempt password change if any password field has input
   if (newPassword || currentPassword || confirmNewPassword) {
    if (!currentPassword) {
        setError('Current password is required to change your password.');
        return;
    }
    if (!newPassword) {
        setError('New password cannot be empty.');
        return;
    }
    if (newPassword !== confirmNewPassword) {
        setError('New password and confirm password do not match.');
        return;
    }
    // Update frontend validation to match backend's strict rules
    const validationErrors = [];
    if (newPassword.length < 8) {
        validationErrors.push('New password must have at least 8 characters.');
    }
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(newPassword)) {
        validationErrors.push('New password must have at least one non alphanumeric character.');
    }
    if (!/\d/.test(newPassword)) {
        validationErrors.push('New password must have at least one digit (\'0\'-\'9\').');
    }
    if (!/[A-Z]/.test(newPassword)) {
        validationErrors.push('New password must have at least one uppercase (\'A\'-\'Z\').');
    }

    if (validationErrors.length > 0) {
        // Join all errors into a single message for display
        setError(validationErrors.join('\n'));
        return;
    }

    try {
        const passwordChangeResponse = await axios.put(
            'http://localhost:3000/api/v1/student/change-password',
            {
                currentPassword,
                newPassword,
            },
            {
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
            }
        );

        if (passwordChangeResponse.data.success) {
            setMessage('Password changed successfully!');
            passwordChangeSuccessful = true;
            setCurrentPassword('');
            setNewPassword('');
            setConfirmNewPassword('');
        } else {
            // Check if backend returned specific validation errors
            if (passwordChangeResponse.data.errors && passwordChangeResponse.data.errors.password) {
                setError(passwordChangeResponse.data.errors.password.join('\n'));
            } else {
                setError(passwordChangeResponse.data.message || 'Failed to change password.');
            }
        }
    } catch (err) {
        console.error('Error changing student password:', err);
        if (err.response && err.response.data && err.response.data.errors && err.response.data.errors.password) {
            // Display specific password validation errors from backend
            setError(err.response.data.errors.password.join('\n'));
        } else if (err.response && err.response.data && err.response.data.message) {
            setError(err.response.data.message);
        } else {
            setError('An unexpected error occurred during password change. Please try again.');
        }
        return;
    }
}

    // --- Handle Profile Update ---
    // This assumes you want to allow changing name, email, phone, grade.
    // If you don't want to allow these fields to be updated, remove this block.
    // You MUST ensure your server.js has an active PUT '/api/students/profile' endpoint
    // that handles updates to name, email, phone, grade.
    try {
        const profileUpdateResponse = await axios.put(
            'http://localhost:3000/api/v1/student/profile',
            { name: fullName, email, phone, grade }, // Send the fields you want to update
            {
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
            }
        );
        if (profileUpdateResponse.data.success) {
            profileUpdateSuccessful = true;
            // If password change also happened, append message
            if (passwordChangeSuccessful) {
                setMessage(prev => prev + ' And profile updated successfully!');
            } else {
                setMessage('Profile updated successfully!');
            }
            // Optionally update localStorage userData if it exists and reflects current data
            // const currentUserData = JSON.parse(localStorage.getItem('userData'));
            // if (currentUserData) {
            //     localStorage.setItem('userData', JSON.stringify({
            //         ...currentUserData,
            //         name: fullName,
            //         email: email,
            //         phone: phone,
            //         grade: grade
            //     }));
            // }
        } else {
             // This else block might be redundant if the catch block below handles all errors,
             // but it's good for explicit non-error backend responses.
             setError(profileUpdateResponse.data.message || 'Failed to update profile.');
        }

    } catch (err) {
        console.error('Error updating student profile:', err);
        if (err.response && err.response.data && err.response.data.message) {
            setError(err.response.data.message);
        } else if (err.response && err.response.status === 400 && err.response.data.message.includes('already exists')) {
            setError(err.response.data.message); // For duplicate email/roll number error
        }
        else {
            setError('An unexpected error occurred during profile update. Please try again.');
        }
    }


    // If no password change or profile update was attempted, or if only one was attempted and failed without a message
    if (!passwordChangeSuccessful && !profileUpdateSuccessful && !message && !error) {
        setMessage('No changes detected or nothing to update.');
    }
  };

  return (
    <div className="student-setting-container">
      <StudentSidebar isMobile={false} showMobileMenu={false} />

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
                disabled={!isTokenPresent} // Disable if no token
              />
            </div>

            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={!isTokenPresent} // Disable if no token
              />
            </div>

            {/* Display Roll Number (usually read-only) */}
            <div className="form-group">
              <label>Roll Number</label>
              <input
                type="text"
                value={rollNumber}
                disabled // Roll Number is usually not editable
                readOnly
              />
            </div>

            {/* Display Grade (allow editing if desired) */}
            <div className="form-group">
              <label>Grade</label>
              <input
                type="text"
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                disabled={!isTokenPresent} // Disable if no token
              />
            </div>

            {/* Display Phone (allow editing if desired) */}
            <div className="form-group">
              <label>Phone</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                disabled={!isTokenPresent} // Disable if no token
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
                disabled={!isTokenPresent} // Disable if no token
                // required // HTML required can conflict with custom validation, handled in JS
              />
            </div>

            <div className="form-group">
              <label>New Password</label>
              <input
                type="password"
                placeholder="Enter new password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                disabled={!isTokenPresent} // Disable if no token
                // required
              />
            </div>

            <div className="form-group">
              <label>Confirm New Password</label>
              <input
                type="password"
                placeholder="Confirm new password"
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                disabled={!isTokenPresent} // Disable if no token
                // required
              />
            </div>

            <hr />

            <button className="save-button" onClick={handleSaveChanges} disabled={!isTokenPresent}>
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentSetting;