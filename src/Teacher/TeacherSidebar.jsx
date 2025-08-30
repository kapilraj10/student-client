import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
    FaUsers,
    FaClipboardCheck,
    FaBook,
    FaBell,
    FaCalendarAlt,
    FaCog,
    FaSignOutAlt,
    FaChalkboardTeacher,
    FaHome
} from "react-icons/fa";
import "./TeacherSidebar.css";

const menuItems = [
    { name: "Dashboard", icon: <FaHome />, path: "/teacher/teacherdashboard" },
    // { name: "Courses", icon: <FaBook />, path: "/teacher/teachercourses" },
    { name: "Attendance", icon: <FaClipboardCheck />, path: "/teacher/teacherattendance" },
    // { name: "Students", icon: <FaUsers />, path: "/teacher/teacherstudents" },
    // { name: "Notices", icon: <FaBell />, path: "/teacher/teachernotices" },
    { name: "Routine", icon: <FaCalendarAlt />, path: "/teacher/teacherroutine" },
    { name: "Profile", icon: <FaChalkboardTeacher />, path: "/teacher/teacherprofile" },
    { name: "Setting", icon: <FaCog />, path: "/teacher/teachersetting" },    
];

const TeacherSidebar = ({ showMobileMenu, isMobile, toggleMobileMenu }) => {
    const location = useLocation();
    const [teacherName, setTeacherName] = useState('');

    useEffect(() => {
        const storedData = localStorage.getItem('userData');
        if (storedData) {
            try {
                const userData = JSON.parse(storedData);
                setTeacherName(userData.name || 'Teacher');
            } catch (error) {
                console.error("Error parsing user data from localStorage", error);
                setTeacherName('Teacher');
            }
        } else {
            setTeacherName('Teacher');
        }
    }, []);

    const handleLogout = () => {
        localStorage.clear();
        window.location.href = "/teacher/login";
    };

    return (
        <div
            className={`sidebar ${isMobile ? 'mobile-sidebar' : ''} ${showMobileMenu ? 'show' : ''}`}
            onClick={isMobile ? toggleMobileMenu : undefined}
        >
            <div className="logo">
                <FaChalkboardTeacher className="logo-icon" />
                Teacher Portal
            </div>
            <div style={{ color: 'white', paddingLeft: '10px', marginBottom: '20px' }}>
                Welcome, {teacherName}
            </div>

            <nav className="nav-links">
                {menuItems.map(({ name, icon, path }) => (
                    <Link to={path} key={name} className="nav-link">
                        <div className={`nav-item ${location.pathname === path ? 'active' : ''}`}>
                            <span className="nav-icon">{icon}</span>
                            <span>{name}</span>
                        </div>
                    </Link>
                ))}
            </nav>

            <div className="logout" onClick={handleLogout}>
                <FaSignOutAlt className="logout-icon" />
                Log Out
            </div>
        </div>
    );
};

export default TeacherSidebar;
