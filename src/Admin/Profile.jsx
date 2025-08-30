import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaUser, FaEnvelope } from "react-icons/fa";
import "./Profile.css";
import Sidebar from "./Sidebar";

const Profile = () => {
    const navigate = useNavigate();
    const [adminData, setAdminData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const verifyAuthentication = () => {
            try {
                const token = localStorage.getItem('authToken');
                const storedData = localStorage.getItem('adminData');
                
                // Critical: Check for both token and data
                if (!token || !storedData) {
                    console.warn("Authentication missing: Token or data not found");
                    navigate('/admin/login');
                    return;
                }

                const parsedData = JSON.parse(storedData);
                
                // Validate data structure
                if (!parsedData || !parsedData.name || !parsedData.email) {
                    console.error("Invalid admin data structure");
                    throw new Error("Invalid admin data format");
                }

                setAdminData(parsedData);
                setError(null);
            } catch (err) {
                console.error("Authentication error:", err);
                setError("Authentication failed. Please login again.");
                // Clear corrupted data
                localStorage.removeItem('authToken');
                localStorage.removeItem('adminData');
                navigate('/admin/login');
            } finally {
                setLoading(false);
            }
        };

        verifyAuthentication();
    }, [navigate]);

    // Add authentication state monitoring
    useEffect(() => {
        const handleStorageChange = (e) => {
            if (e.key === 'authToken' && !e.newValue) {
                console.warn("Auth token removed during session");
                navigate('/admin/login');
            }
        };

        window.addEventListener('storage', handleStorageChange);
        return () => window.removeEventListener('storage', handleStorageChange);
    }, [navigate]);

    if (loading) {
        return (
            <div className="profile-page-layout">
                <Sidebar />
                <div className="profile-content loading-container">
                    <div className="spinner"></div>
                    <p>Loading profile...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="profile-page-layout">
                <Sidebar />
                <div className="profile-content error-container">
                    <div className="error-icon">⚠️</div>
                    <h2>Authentication Error</h2>
                    <p>{error}</p>
                    <button 
                        className="retry-btn"
                        onClick={() => window.location.reload()}
                    >
                        Retry
                    </button>
                </div>
            </div>
        );
    }

    if (!adminData) {
        return (
            <div className="profile-page-layout">
                <Sidebar />
                <div className="profile-content no-data-container">
                    <div className="no-data-icon">🔍</div>
                    <h2>No Profile Data</h2>
                    <p>Unable to load admin profile. Please login again.</p>
                    <button 
                        className="login-btn"
                        onClick={() => navigate('/admin/login')}
                    >
                        Go to Login
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="profile-page-layout">
            <Sidebar />
            <div className="profile-content">
                <h1 className="profile-title">Admin Profile</h1>
                <div className="profile-card">
                    <div className="profile-header">
                        <FaUser className="profile-icon" />
                        <p className="profile-description">Admin Details</p>
                    </div>
                    <div className="profile-info">
                        <div className="info-row">
                            <span className="info-label">Name:</span>
                            <span className="info-value">{adminData.name}</span>
                        </div>
                        <div className="info-row">
                            <span className="info-label">Email:</span>
                            <div className="email-container">
                                <FaEnvelope className="profile-info-icon" />
                                <span className="info-value">{adminData.email}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;