import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  FaUserGraduate,
  FaUsers,
  FaClipboardCheck,
  FaCode,
  FaBell,
  FaCalendarAlt,
  FaCog,
  FaSignOutAlt,
  FaUser
} from "react-icons/fa";
import "./StudentSidebar.css";

const menuItems = [
    { name: "Dashboard", icon: <FaUserGraduate />, path: "/student/studentdashboard" },
    // { name: "Courses", icon: <FaUsers />, path: "/student/studentcourses" },
    { name: "Attendance", icon: <FaClipboardCheck />, path: "/student/studentattendance" },
    // { name: "Assignment", icon: <FaCode />, path: "/student/studentassignment" },
    // { name: "Notices", icon: <FaBell />, path: "/student/studentnotices" },
    { name: "Routine", icon: <FaCalendarAlt />, path: "/student/studentroutine" },
    { name: "Profile", icon: <FaUser />, path: "/student/studentprofile" },
    { name: "Setting", icon: <FaCog />, path: "/student/studentsetting" }, 
];

const StudentSidebar = ({ showMobileMenu, isMobile, toggleMobileMenu }) => {
  const location = useLocation();
  const [studentName, setStudentName] = useState('');

  useEffect(() => {
    const storedData = localStorage.getItem('userData');
    if (storedData) {
      try {
        const userData = JSON.parse(storedData);
        setStudentName(userData.name || 'Student'); // Default to 'Student' if name is not available
      } catch (error) {
        console.error("Error parsing user data from localStorage", error);
        setStudentName('Student');
      }
    } else {
        setStudentName('Student');
    }
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/student/login";
  };

  return (
    <div
      className={`sidebar ${isMobile ? 'mobile-sidebar' : ''} ${showMobileMenu ? 'show' : ''}`}
      onClick={isMobile ? toggleMobileMenu : undefined}
    >
      <div className="logo">
        <FaUserGraduate className="logo-icon" />
        Student Portal
      </div>
      <div style={{color: 'white', paddingLeft: '10px', marginBottom: '20px'}}>
        Welcome, {studentName}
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

export default StudentSidebar;