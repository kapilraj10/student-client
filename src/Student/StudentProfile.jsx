import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './StudentProfile.css';
import StudentSidebar from './StudentSidebar'; // Make sure the path is correct

function Profile() {
  const [studentData, setStudentData] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const storedData = localStorage.getItem('userData');
    const token = localStorage.getItem('authToken');

    if (!storedData || !token) {
      navigate('/student/login');
      return;
    }

    try {
      setStudentData(JSON.parse(storedData));
    } catch (error) {
      console.error('Error parsing user data:', error);
      localStorage.removeItem('userData');
      localStorage.removeItem('authToken');
      navigate('/student/login');
    }
  }, [navigate]);

  if (!studentData) {
    return (
      <div className="profile-page-layout">
        <StudentSidebar />
        <div className="profile-content loading-container">Loading profile...</div>
      </div>
    );
  }

  return (
    <div className="profile-page-layout">
      <StudentSidebar />
      <div className="profile-content">
        <h1 className="profile-title">Student Profile</h1>
        <div className="profile-card">
          <div className="profile-info">
            <p>
              <span className="info-label">Name:</span> {studentData.name}
            </p>
            <p>
              <span className="info-label">Email:</span> {studentData.email}
            </p>
            <p>
              <span className="info-label">Roll No:</span> {studentData.rollNumber || 'N/A'}
            </p>
            <p>
              <span className="info-label">Class:</span> {studentData.grade || 'N/A'}
            </p>
            <p>
              <span className="info-label">Phone:</span> {studentData.phone || 'N/A'}
            </p>
            {/* Add more profile information here as needed */}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;