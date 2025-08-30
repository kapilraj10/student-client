import React, { useState, useEffect } from 'react';
import './Attendance.css'; 
import AdminSidebar from './Sidebar'; 

const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    const date = new Date(dateString + 'T00:00:00');
    return date.toLocaleDateString(undefined, options);
};

const Attendance = () => {
    const [allAttendanceRecords, setAllAttendanceRecords] = useState([]);
    const [selectedDate, setSelectedDate] = useState('');
    const [showMobileMenu, setShowMobileMenu] = useState(false);
    const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const loadAttendanceData = () => {
            setIsLoading(true);
            const localStorageKey = 'allDetailedAttendanceRecords';
            const storedData = localStorage.getItem(localStorageKey);
            
            if (storedData) {
                try {
                    const parsedData = JSON.parse(storedData);
                    if (Array.isArray(parsedData)) {
                        setAllAttendanceRecords(parsedData);
                    } else {
                        console.error("Data in localStorage is not an array:", parsedData);
                        setAllAttendanceRecords([]);
                    }
                } catch (e) {
                    console.error("Failed to parse attendance data from localStorage:", e);
                    setAllAttendanceRecords([]);
                }
            }
            setIsLoading(false);
        };
        
        loadAttendanceData();
        
        const handleStorageChange = (e) => {
            if (e.key === 'allDetailedAttendanceRecords') {
                loadAttendanceData();
            }
        };
        
        window.addEventListener('storage', handleStorageChange);
        return () => window.removeEventListener('storage', handleStorageChange);
    }, []);

    useEffect(() => {
        const handleResize = () => {
            setIsMobile(window.innerWidth < 768);
            if (!window.matchMedia('(max-width: 767px)').matches) {
                setShowMobileMenu(false);
            }
        };
        
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const filteredRecords = allAttendanceRecords.find(
        (record) => record.date === selectedDate
    );

    const availableDates = [...new Set(allAttendanceRecords.map(record => record.date))];

    return (
        <div className="admin-layout">
            <AdminSidebar
                showMobileMenu={showMobileMenu}
                isMobile={isMobile}
                toggleMobileMenu={setShowMobileMenu}
            />
            <div className={`main-content ${showMobileMenu ? 'menu-open' : ''}`}>
                <div className="admin-attendance-container">
                    <div className="header-section">
                        <h2>Admin Attendance Dashboard</h2>
                        <p className="description">
                            View and manage attendance records submitted by teachers
                        </p>
                    </div>
                    
                    <div className="date-selector-container">
                        <label htmlFor="attendance-date">Select Date:</label>
                        <div className="select-wrapper">
                            <select
                                id="attendance-date"
                                value={selectedDate}
                                onChange={(e) => setSelectedDate(e.target.value)}
                                className="date-select"
                            >
                                <option value="">Choose a date</option>
                                {availableDates.length > 0 ? (
                                    availableDates.map((date) => (
                                        <option key={date} value={date}>
                                            {formatDate(date)}
                                        </option>
                                    ))
                                ) : (
                                    <option disabled>No records available</option>
                                )}
                            </select>
                            <div className="select-arrow">▼</div>
                        </div>
                    </div>
                    
                    {isLoading ? (
                        <div className="loading-container">
                            <div className="loading-spinner"></div>
                            <p>Loading attendance records...</p>
                        </div>
                    ) : selectedDate && !filteredRecords ? (
                        <div className="no-records-message animate-fade-in">
                            <div className="icon-container">
                                <span className="no-records-icon">📋</span>
                            </div>
                            <h3>No Records Found</h3>
                            <p>No attendance records available for {formatDate(selectedDate)}</p>
                        </div>
                    ) : filteredRecords ? (
                        <div className="table-container animate-slide-up">
                            <div className="table-header">
                                <h3>Attendance for {formatDate(filteredRecords.date)}</h3>
                                <div className="record-count">
                                    {filteredRecords.records.length} records
                                </div>
                            </div>
                            <div className="table-wrapper">
                                <table>
                                    <thead>
                                        <tr>
                                            <th className="student-id-header">STUDENT ID</th>
                                            <th>NAME</th>
                                            <th>GRADE</th>
                                            <th>STATUS</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredRecords.records.map((record, index) => (
                                            <tr key={index} className="animate-fade-in-row">
                                                <td className="student-id-cell">{record.studentId || 'N/A'}</td>
                                                <td>{record.name}</td>
                                                <td>{record.grade}</td>
                                                <td className={`status-${record.status}`}>
                                                    {record.status.charAt(0).toUpperCase() + record.status.slice(1)}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    ) : (
                        <div className="initial-state animate-fade-in">
                            <div className="illustration">
                                <span className="dashboard-icon">📊</span>
                            </div>
                            <h3>Welcome to Attendance Dashboard</h3>
                            <p>Select a date to view attendance records</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Attendance;