import React, { useState, useEffect } from 'react';
import StudentSidebar from './StudentSidebar';
import './StudentAttendance.css';

const StudentAttendance = () => {
    const [monthlyAttendance, setMonthlyAttendance] = useState([]);
    const [monthlySummary, setMonthlySummary] = useState({ present: 0, absent: 0, late: 0 });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    
    // Student configuration
    const loggedInStudentId = 'student1';
    const loggedInStudentName = 'Bhumi';
    
    // Initialize attendance data
    useEffect(() => {
        setLoading(true);
        setError(null);
        
        try {
            // Always create fresh sample data for demonstration
            const sampleData = [
                { date: '2025-05-20', status: 'Present' },
                { date: '2025-05-19', status: 'Late' },
                { date: '2025-05-18', status: 'Absent' },
                { date: '2025-05-17', status: 'Present' },
                { date: '2025-05-16', status: 'Present' },
                { date: '2025-05-15', status: 'Present' },
                { date: '2025-05-14', status: 'Absent' },
                { date: '2025-05-13', status: 'Present' },
                { date: '2025-05-12', status: 'Late' },
                { date: '2025-05-11', status: 'Present' },
                { date: '2025-05-10', status: 'Present' },
                { date: '2025-05-09', status: 'Absent' },
                { date: '2025-05-08', status: 'Present' },
                { date: '2025-05-07', status: 'Present' },
                { date: '2025-05-06', status: 'Present' },
                { date: '2025-05-05', status: 'Late' },
                { date: '2025-05-04', status: 'Present' },
                { date: '2025-05-03', status: 'Present' },
                { date: '2025-05-02', status: 'Absent' },
                { date: '2025-05-01', status: 'Present' }
            ];
            
            // Set the attendance data directly
            setMonthlyAttendance(sampleData);
            
            // Calculate summary counts
            const counts = sampleData.reduce(
                (acc, record) => {
                    if (record.status === 'Present') acc.present++;
                    else if (record.status === 'Absent') acc.absent++;
                    else if (record.status === 'Late') acc.late++;
                    return acc;
                },
                { present: 0, absent: 0, late: 0 }
            );
            
            setMonthlySummary(counts);
        } catch (err) {
            console.error("Error processing attendance data:", err);
            setError("Failed to process attendance data. Please try again.");
        } finally {
            setLoading(false);
        }
    }, [loggedInStudentId, loggedInStudentName]);
    
    const formatDate = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return 'Invalid Date';
        
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };
    
    return (
        <div className="student-attendance-page-layout">
            <StudentSidebar />
            <div className="student-attendance-content">
                {loading && (
                    <div className="loading-container">
                        <div className="spinner"></div>
                        <p>Loading attendance data...</p>
                    </div>
                )}
                
                {error && (
                    <div className="error-container">
                        <p>{error}</p>
                    </div>
                )}
                
                {!loading && !error && (
                    <>
                        <div className="attendance-header">
                            <h1>Your Attendance</h1>
                            <p>Welcome, {loggedInStudentName}</p>
                        </div>
                        
                        <div className="attendance-summary">
                            <h2>Monthly Summary</h2>
                            <div className="summary-cards">
                                <div className="summary-card present">
                                    <div className="count">{monthlySummary.present}</div>
                                    <div className="label">Present</div>
                                </div>
                                <div className="summary-card absent">
                                    <div className="count">{monthlySummary.absent}</div>
                                    <div className="label">Absent</div>
                                </div>
                                <div className="summary-card late">
                                    <div className="count">{monthlySummary.late}</div>
                                    <div className="label">Late</div>
                                </div>
                            </div>
                        </div>
                        
                        <div className="attendance-records">
                            <h2>Detailed Records</h2>
                            {monthlyAttendance.length > 0 ? (
                                <div className="records-table">
                                    <table>
                                        <thead>
                                            <tr>
                                                <th>Date</th>
                                                <th>Status</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {monthlyAttendance.map((record, index) => (
                                                <tr key={index}>
                                                    <td>{formatDate(record.date)}</td>
                                                    <td className={`status ${record.status.toLowerCase()}`}>
                                                        {record.status}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <div className="no-records">
                                    <p>No attendance records found for this month.</p>
                                </div>
                            )}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default StudentAttendance;