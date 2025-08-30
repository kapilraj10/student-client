import React, { useState, useEffect, useCallback } from 'react';
import { Search, ChevronDown, ChevronUp, Menu, CalendarDays, Save, History, RefreshCw } from 'lucide-react';
import './TAttendance.css';
import Sidebar from "./Sidebar";

const TAttendance = () => {
    const [teachers, setTeachers] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
    const [showMobileMenu, setShowMobileMenu] = useState(false);
    const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
    const [calendarOpen, setCalendarOpen] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const teachersPerPage = 10;
    const [loading, setLoading] = useState(false);
    // eslint-disable-next-line no-unused-vars
    const [error, setError] = useState(null);
    const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().split('T')[0]);
    const [attendanceData, setAttendanceData] = useState({});
    const [isSaving, setIsSaving] = useState(false);
    const [changedRow, setChangedRow] = useState(null);
    const [showHistory, setShowHistory] = useState(false);
    const [historyDates, setHistoryDates] = useState([]);
    
    const fetchTeachers = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await fetch('http://localhost:3000/api/v1/teachers');
            if (!response.ok) {
                throw new Error(`Failed to fetch teachers: ${response.status}`);
            }
            const responseData = await response.json();
            const teachersArray = Array.isArray(responseData)
                ? responseData
                : (responseData?.data || []);
                
            if (teachersArray.length > 0) {
                setTeachers(teachersArray);
                
                // Get all saved attendance dates for history
                const localStorageKey = 'teacherAttendanceRecords';
                const storedRecords = localStorage.getItem(localStorageKey);
                if (storedRecords) {
                    const allRecords = JSON.parse(storedRecords);
                    const dates = allRecords.map(record => record.date).sort((a, b) => new Date(b) - new Date(a));
                    setHistoryDates(dates);
                }
                
                // Load attendance for selected date
                const dateEntry = storedRecords ? JSON.parse(storedRecords).find(entry => entry.date === attendanceDate) : null;
                const initialAttendance = {};
                teachersArray.forEach(teacher => {
                    const savedRecord = dateEntry?.records.find(record => record.teacherId === teacher._id);
                    initialAttendance[teacher._id] = savedRecord ? savedRecord.status : 'present';
                });
                setAttendanceData(initialAttendance);
            } else {
                setTeachers([]);
                setAttendanceData({});
            }
        } catch (err) {
            console.error("Fetch error:", err);
            setError(err.message || 'An error occurred while fetching teachers.');
            setTeachers([]);
            setAttendanceData({});
        } finally {
            setLoading(false);
        }
    }, [attendanceDate]);

    useEffect(() => {
        fetchTeachers();
    }, [fetchTeachers]);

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

    const calculateAttendanceSummary = (teachersList, data) => {
        let presentCount = 0;
        let absentCount = 0;
        let lateCount = 0;
        
        if (teachersList && data) {
            teachersList.forEach(teacher => {
                const status = data[teacher._id];
                if (status === 'present') presentCount++;
                else if (status === 'absent') absentCount++;
                else if (status === 'late') lateCount++;
            });
        }
        return { present: presentCount, absent: absentCount, late: lateCount };
    };

    const handleSort = (key) => {
        let direction = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    const filteredTeachers = teachers.filter(teacher => {
         const query = searchQuery.toLowerCase();
        return teacher.name.toLowerCase().includes(query) ||
               (teacher.subject && teacher.subject.toLowerCase().includes(query)) ||
               (teacher.grade && teacher.grade.toLowerCase().includes(query));
    });
    
    const sortedTeachers = [...filteredTeachers].sort((a, b) => {
        if (sortConfig.key) {
            const aValue = a[sortConfig.key];
            const bValue = b[sortConfig.key];
            
            if (aValue == null && bValue == null) return 0;
            if (aValue == null) return sortConfig.direction === 'asc' ? 1 : -1;
            if (bValue == null) return sortConfig.direction === 'asc' ? -1 : 1;

            if (typeof aValue === 'string' && typeof bValue === 'string') {
                const comparison = aValue.toLowerCase().localeCompare(bValue.toLowerCase());
                return sortConfig.direction === 'asc' ? comparison : -comparison;
            }
            if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
            if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
    });
    
    const indexOfLastTeacher = currentPage * teachersPerPage;
    const indexOfFirstTeacher = indexOfLastTeacher - teachersPerPage;
    const currentTeachers = sortedTeachers.slice(indexOfFirstTeacher, indexOfLastTeacher);
    const totalPages = Math.ceil(sortedTeachers.length / teachersPerPage);
    const pageNumbers = [];
    for (let i = 1; i <= totalPages; i++) {
        pageNumbers.push(i);
    }

    const handleAttendanceChange = (teacherId, status) => {
        setAttendanceData(prev => ({
            ...prev,
            [teacherId]: status
        }));
        setChangedRow(teacherId);
        setTimeout(() => setChangedRow(null), 1000);
    };

    const handleSaveAttendance = () => {
        setIsSaving(true);
        
        const attendanceRecords = teachers.map(teacher => ({
            date: attendanceDate,
            teacherId: teacher._id,
            name: teacher.name,
            subject: teacher.subject,
            grade: teacher.grade || 'N/A',
            status: attendanceData[teacher._id] || 'present',
        }));
        
        const localStorageKey = 'teacherAttendanceRecords';
        const storedRecords = localStorage.getItem(localStorageKey);
        let allRecords = storedRecords ? JSON.parse(storedRecords) : [];

        const existingIndex = allRecords.findIndex(entry => entry.date === attendanceDate);
        if (existingIndex !== -1) {
            allRecords[existingIndex].records = attendanceRecords;
        } else {
            allRecords.push({
                date: attendanceDate,
                records: attendanceRecords,
            });
        }
        
        localStorage.setItem(localStorageKey, JSON.stringify(allRecords));
        
        // Update history dates
        const dates = allRecords.map(record => record.date).sort((a, b) => new Date(b) - new Date(a));
        setHistoryDates(dates);
        
        setTimeout(() => {
            setIsSaving(false);
            alert(`Teacher attendance for ${formatDate(attendanceDate)} saved successfully!`);
        }, 800);
    };

    const handleDateSelect = (date) => {
        setAttendanceDate(date);
        setCalendarOpen(false);
        setShowHistory(false);
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'Select Date';
        const options = { year: 'numeric', month: 'long', day: 'numeric' };
        const date = new Date(dateString + 'T00:00:00');
        if (isNaN(date.getTime())) {
            return 'Invalid Date';
        }
        return date.toLocaleDateString(undefined, options);
    };
    
    const SortIcon = ({ column }) => (
        <span className="sort-icon">
            {sortConfig.key === column && sortConfig.direction === 'asc' ?
                <ChevronUp size={16} color="#4361ee" /> :
                <ChevronDown size={16} color="#4361ee" />
            }
        </span>
    );

    const currentAttendanceSummary = calculateAttendanceSummary(currentTeachers, attendanceData);

    return (
        <div className="admin-layout">
            <Sidebar
                showMobileMenu={showMobileMenu}
                isMobile={isMobile}
                toggleMobileMenu={setShowMobileMenu}
            />
            <div className={`main-content ${showMobileMenu ? 'menu-open' : ''}`}>
                <div className="mobile-header">
                    <button className="menu-toggle" onClick={() => setShowMobileMenu(!showMobileMenu)}>
                        <Menu size={24} color="#2b2d42" />
                    </button>
                    <h2>Teacher Attendance</h2>
                </div>
                
                <div className="attendance-list-container">
                    <div className="header-section">
                        {!isMobile && <h2>Teacher Attendance</h2>}
                        <div className="controls-section">
                            <div className="search-container">
                                <Search className="search-icon" color="#8d99ae" />
                                <input
                                    type="text"
                                    placeholder="Find teachers..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="search-input"
                                    aria-label="Search teachers"
                                />
                            </div>
                            
                            <div className="date-picker-container">
                                <button
                                    className="date-picker-btn"
                                    onClick={() => {
                                        setCalendarOpen(!calendarOpen);
                                        setShowHistory(false);
                                    }}
                                    aria-expanded={calendarOpen}
                                    aria-haspopup="true"
                                >
                                    <CalendarDays size={16} color="#fff" />
                                    {formatDate(attendanceDate)}
                                    {calendarOpen ?
                                        <ChevronUp size={12} color="#fff" className="chevron" /> :
                                        <ChevronDown size={12} color="#fff" className="chevron" />
                                    }
                                </button>
                                
                                {calendarOpen && (
                                    <div className="calendar-dropdown">
                                        <input
                                            type="date"
                                            className="calendar-input"
                                            value={attendanceDate}
                                            onChange={(e) => handleDateSelect(e.target.value)}
                                            aria-label="Select attendance date"
                                        />
                                        <div className="calendar-actions">
                                            <button 
                                                className="history-btn"
                                                onClick={() => {
                                                    setShowHistory(!showHistory);
                                                    setCalendarOpen(false);
                                                }}
                                            >
                                                <History size={14} />
                                                View History
                                            </button>
                                        </div>
                                    </div>
                                )}
                                
                                {showHistory && (
                                    <div className="history-dropdown">
                                        <h3>Previous Attendance Records</h3>
                                        <div className="history-list">
                                            {historyDates.length > 0 ? (
                                                historyDates.map(date => (
                                                    <div 
                                                        key={date} 
                                                        className={`history-item ${date === attendanceDate ? 'active' : ''}`}
                                                        onClick={() => handleDateSelect(date)}
                                                    >
                                                        {formatDate(date)}
                                                    </div>
                                                ))
                                            ) : (
                                                <p className="no-history">No previous records found</p>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                            
                            <button 
                                className="refresh-btn"
                                onClick={fetchTeachers}
                                disabled={loading}
                                aria-label="Refresh teacher data"
                            >
                                <RefreshCw size={16} className={loading ? 'spinning' : ''} />
                            </button>
                        </div>
                    </div>
                    
                    <div className="table-and-summary-container">
                        <div className="table-container">
                            {loading && (
                                <div className="table-loading-overlay">
                                    <div className="spinner"></div>
                                </div>
                            )}
                            
                            <div className="table-wrapper">
                                <table>
                                    <thead>
                                        <tr>
                                            <th>ID</th>
                                            <th onClick={() => handleSort('name')}>
                                                Name {sortConfig.key === 'name' && <SortIcon column="name" />}
                                            </th>
                                            <th onClick={() => handleSort('subject')}>
                                                Subject {sortConfig.key === 'subject' && <SortIcon column="subject" />}
                                            </th>
                                            <th>Grade(s) Taught</th>
                                            <th>Attendance for {formatDate(attendanceDate)}</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {currentTeachers.length > 0 ? (
                                            currentTeachers.map((teacher, index) => (
                                                <tr 
                                                    key={teacher._id} 
                                                    className={changedRow === teacher._id ? 'row-highlight' : ''}
                                                >
                                                    <td>{indexOfFirstTeacher + index + 1}</td>
                                                    <td>
                                                        <div className="teacher-info">
                                                            <span>{teacher.name}</span>
                                                        </div>
                                                    </td>
                                                    <td>{teacher.subject}</td>
                                                    <td>{teacher.grade || 'N/A'}</td>
                                                    <td>
                                                        <div className="attendance-controls">
                                                            <label className={`attendance-option ${attendanceData[teacher._id] === 'present' ? 'active-present' : ''}`}>
                                                                <input
                                                                    type="radio"
                                                                    name={`attendance-${teacher._id}`}
                                                                    value="present"
                                                                    checked={attendanceData[teacher._id] === 'present'}
                                                                    onChange={() => handleAttendanceChange(teacher._id, 'present')}
                                                                />
                                                                Present
                                                            </label>
                                                            <label className={`attendance-option ${attendanceData[teacher._id] === 'absent' ? 'active-absent' : ''}`}>
                                                                <input
                                                                    type="radio"
                                                                    name={`attendance-${teacher._id}`}
                                                                    value="absent"
                                                                    checked={attendanceData[teacher._id] === 'absent'}
                                                                    onChange={() => handleAttendanceChange(teacher._id, 'absent')}
                                                                />
                                                                Absent
                                                            </label>
                                                            <label className={`attendance-option ${attendanceData[teacher._id] === 'late' ? 'active-late' : ''}`}>
                                                                <input
                                                                    type="radio"
                                                                    name={`attendance-${teacher._id}`}
                                                                    value="late"
                                                                    checked={attendanceData[teacher._id] === 'late'}
                                                                    onChange={() => handleAttendanceChange(teacher._id, 'late')}
                                                                />
                                                                Late
                                                            </label>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr className="no-results">
                                                <td colSpan="5">No teachers found matching your search</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                        
                        <div className="action-section">
                            <button
                                className="save-attendance-button"
                                onClick={handleSaveAttendance}
                                disabled={loading || isSaving}
                            >
                                {isSaving ? (
                                    <>
                                        <div className="small-spinner"></div>
                                        Saving...
                                    </>
                                ) : (
                                    <>
                                        <Save size={16} style={{ marginRight: '8px' }} />
                                        Save Attendance
                                    </>
                                )}
                            </button>
                            
                            <div className="attendance-summary">
                                <h3 className="summary-title">Current Page Summary</h3>
                                <div className="summary-item present">
                                    <span>Present:</span>
                                    <span>{currentAttendanceSummary.present}</span>
                                </div>
                                <div className="summary-item absent">
                                    <span>Absent:</span>
                                    <span>{currentAttendanceSummary.absent}</span>
                                </div>
                                <div className="summary-item late">
                                    <span>Late:</span>
                                    <span>{currentAttendanceSummary.late}</span>
                                </div>
                                <div className="summary-item total">
                                    <span>Total (Page):</span>
                                    <span>{currentTeachers.length}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="pagination">
                        <div className="pagination-controls">
                            <button
                                className="pagination-arrow"
                                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                                disabled={currentPage === 1 || pageNumbers.length <= 1}
                                aria-label="Previous page"
                            >
                                <ChevronDown size={16} style={{ transform: 'rotate(90deg)' }} />
                            </button>
                            {pageNumbers.map(number => (
                                <button
                                    key={number}
                                    className={`pagination-number ${currentPage === number ? 'active' : ''}`}
                                    onClick={() => setCurrentPage(number)}
                                    aria-label={`Page ${number}`}
                                >
                                    {number}
                                </button>
                            ))}
                            <button
                                className="pagination-arrow"
                                onClick={() => setCurrentPage(Math.min(currentPage + 1, totalPages))}
                                disabled={currentPage === totalPages || pageNumbers.length <= 1}
                                aria-label="Next page"
                            >
                                <ChevronDown size={16} style={{ transform: 'rotate(-90deg)' }} />
                            </button>
                        </div>
                        <div className="pagination-info">
                            <span>
                                Showing {sortedTeachers.length > 0 ? indexOfFirstTeacher + 1 : 0} -
                                {Math.min(indexOfLastTeacher, sortedTeachers.length)} of
                                {sortedTeachers.length} teachers 
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TAttendance;