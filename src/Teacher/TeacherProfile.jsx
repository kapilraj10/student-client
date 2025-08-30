import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import TeacherSidebar from './TeacherSidebar';
import { FaChalkboardTeacher, FaEnvelope } from 'react-icons/fa';
import './TeacherProfile.css';

const TeacherProfile = () => {
    const [teacherData, setTeacherData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const storedData = localStorage.getItem('userData');
        const token = localStorage.getItem('authToken');

        if (!storedData || !token) {
            navigate('/teacher/login');
            return;
        }

        try {
            const userData = JSON.parse(storedData);
            if (!userData || !userData.name || !userData.email) {
                throw new Error("Invalid user data in localStorage");
            }
            setTeacherData(userData);
        } catch (err) {
            console.error('Error parsing or validating user data:', err);
            setError("Failed to load profile data. Please log in again.");
            localStorage.removeItem('userData');
            localStorage.removeItem('authToken');
            navigate('/teacher/login');
        } finally {
            setLoading(false);
        }
    }, [navigate]);

    if (loading) {
        return (
            <div className="profile-page-layout">
                <TeacherSidebar />
                <div className="profile-content loading-container">
                    Loading profile...
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="profile-page-layout">
                <TeacherSidebar />
                <div className="profile-content error-container">
                    {error}
                </div>
            </div>
        );
    }

    if (!teacherData) {
        return (
            <div className="profile-page-layout">
                <TeacherSidebar />
                <div className="profile-content no-data-container">
                    No teacher data available. Please log in.
                </div>
            </div>
        );
    }

    return (
        <div className="profile-page-layout">
            <TeacherSidebar />
            <div className="profile-content">
                <h1 className="profile-title">Teacher Profile</h1>
                <div className="profile-card">
                    <div className="profile-header">
                        <FaChalkboardTeacher className="profile-icon" />
                        <p className="profile-description">Teacher Details</p>
                    </div>
                    <div className="profile-info">
                        <p>
                            <span className="info-label">Name:</span> <span className="info-value">{teacherData.name}</span>
                        </p>
                        <p>
                            <span className="info-label">Email:</span>
                            <FaEnvelope className="profile-info-icon" />
                            <span className="info-value">{teacherData.email}</span>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TeacherProfile;
