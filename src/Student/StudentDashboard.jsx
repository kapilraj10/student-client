/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from 'react';
import Sidebar from './StudentSidebar';
import './StudentDashboard.css';
import { 
  FaRupeeSign, FaBook, FaMoneyCheckAlt, FaBullhorn, FaTasks, 
  FaCalendarAlt, FaExclamationTriangle, FaCheckCircle, FaUpload, FaSync,
  FaChartLine, FaTrophy, FaClipboardList, FaFilePdf, FaFileWord, FaFileImage, FaUser, FaEdit
} from 'react-icons/fa';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

function StudentDashboard() {
  const [notices, setNotices] = useState([]);
  const [totalFee] = useState(15000);
  const [paidFee] = useState(10000);
  const [studentGrade, setStudentGrade] = useState('5');
  const [studentName, setStudentName] = useState('');
  const [editingName, setEditingName] = useState(false);
  const [tempStudentName, setTempStudentName] = useState('');
  const [assignments, setAssignments] = useState([]);
  const [upcomingDeadlines, setUpcomingDeadlines] = useState([]);
  const [today] = useState(new Date());
  const [submissions, setSubmissions] = useState([]);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [performanceData, setPerformanceData] = useState([]);
  const [attendanceData, setAttendanceData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showSubmissionModal, setShowSubmissionModal] = useState(false);
  const [currentAssignment, setCurrentAssignment] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [submissionText, setSubmissionText] = useState('');
  
  // Initialize student data
  useEffect(() => {
    const savedStudentName = localStorage.getItem('studentName');
    if (savedStudentName) {
      setStudentName(savedStudentName);
      setTempStudentName(savedStudentName);
    } else {
      // Set a default name that's not "John Doe"
      const defaultName = "Student";
      setStudentName(defaultName);
      setTempStudentName(defaultName);
      localStorage.setItem('studentName', defaultName);
    }
  }, []);
  
  const loadDataFromStorage = () => {
    try {
      setLoading(true);
      setError(null);
      
      const savedAssignments = JSON.parse(localStorage.getItem('assignments')) || [];
      const savedSubmissions = JSON.parse(localStorage.getItem('submissions')) || [];
      const savedNotices = JSON.parse(localStorage.getItem('notices')) || [];
      
      const studentAssignments = savedAssignments.filter(assignment => {
        if (!assignment.grade) return false;
        const assignmentGrade = String(assignment.grade).trim();
        const studentGradeStr = String(studentGrade).trim();
        return assignmentGrade === studentGradeStr;
      });
      
      const studentNotices = savedNotices.filter(notice => {
        if (!notice.eventFor) return false;
        if (notice.eventFor === 'all') return true;
        if (notice.eventFor === 'students') {
          if (!notice.grade) return true;
          const noticeGrade = String(notice.grade).trim();
          const studentGradeStr = String(studentGrade).trim();
          return noticeGrade === studentGradeStr;
        }
        return false;
      });
      
      setAssignments(studentAssignments);
      setSubmissions(savedSubmissions);
      setNotices(studentNotices);
      setLastUpdated(new Date());
      
      const nextWeek = new Date();
      nextWeek.setDate(today.getDate() + 7);
      
      const deadlines = studentAssignments
        .filter(assignment => {
          if (!assignment.dueDate) return false;
          const dueDate = new Date(assignment.dueDate);
          if (isNaN(dueDate.getTime())) return false;
          return dueDate >= today && dueDate <= nextWeek;
        })
        .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
      
      setUpcomingDeadlines(deadlines);
      
      setPerformanceData([
        { name: 'Math', score: 85 },
        { name: 'Science', score: 78 },
        { name: 'English', score: 92 },
        { name: 'History', score: 88 },
        { name: 'Art', score: 95 }
      ]);
      
      setAttendanceData([
        { name: 'Mon', present: 1 },
        { name: 'Tue', present: 1 },
        { name: 'Wed', present: 0 },
        { name: 'Thu', present: 1 },
        { name: 'Fri', present: 1 },
        { name: 'Sat', present: 0 },
        { name: 'Sun', present: 0 }
      ]);
      
      setLoading(false);
    } catch (error) {
      console.error("Error loading data from localStorage:", error);
      setError("Failed to load data. Please refresh the page.");
      setLoading(false);
    }
  };
  
  useEffect(() => {
    loadDataFromStorage();
    
    const interval = setInterval(() => {
      loadDataFromStorage();
    }, 2000);
    
    const handleStorageChange = (e) => {
      if (e.key === 'assignments' || e.key === 'submissions' || e.key === 'notices') {
        loadDataFromStorage();
      }
    };
    
    window.addEventListener('storage', handleStorageChange);
    
    return () => {
      clearInterval(interval);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [studentGrade, today]);
  
  const getDaysRemaining = (dueDate) => {
    if (!dueDate) return 'Invalid date';
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const due = new Date(dueDate);
    if (isNaN(due.getTime())) {
      return 'Invalid date';
    }
    due.setHours(0, 0, 0, 0);
    
    const diffTime = due - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };
  
  const getPriorityIcon = (priority) => {
    if (!priority) return <FaCheckCircle className="priority-low" />;
    
    switch(priority.toLowerCase()) {
      case 'high':
      case 'urgent':
        return <FaExclamationTriangle className="priority-high" />;
      case 'medium':
      case 'normal':
        return <FaExclamationTriangle className="priority-medium" />;
      default:
        return <FaCheckCircle className="priority-low" />;
    }
  };
  
  const isAssignmentSubmitted = (assignmentId) => {
    if (!assignmentId) return false;
    return submissions.some(submission => submission.assignmentId === assignmentId);
  };
  
  const handleSubmitAssignment = (assignment) => {
    setCurrentAssignment(assignment);
    setShowSubmissionModal(true);
  };
  
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
    }
  };
  
  const submitAssignmentWithFile = () => {
    if (!currentAssignment) return;
    
    const newSubmission = {
      id: Date.now().toString(),
      assignmentId: currentAssignment.id,
      studentId: 'S1001',
      studentName: studentName, // Use the actual student name
      submissionDate: new Date().toISOString(),
      status: 'submitted',
      text: submissionText,
      fileName: selectedFile ? selectedFile.name : null,
      fileType: selectedFile ? selectedFile.type : null,
      fileSize: selectedFile ? selectedFile.size : null,
      fileData: selectedFile ? 'mock-file-data' : null
    };
    
    const updatedSubmissions = [...submissions, newSubmission];
    localStorage.setItem('submissions', JSON.stringify(updatedSubmissions));
    setSubmissions(updatedSubmissions);
    
    // Dispatch storage event to notify teacher dashboard
    window.dispatchEvent(new StorageEvent('storage', {
      key: 'submissions',
      newValue: JSON.stringify(updatedSubmissions),
      url: window.location.href
    }));
    
    setSelectedFile(null);
    setSubmissionText('');
    setShowSubmissionModal(false);
    setCurrentAssignment(null);
    
    alert('Assignment submitted successfully!');
  };
  
  const handleRefresh = () => {
    loadDataFromStorage();
  };
  
  const handleEditName = () => {
    setEditingName(true);
    setTempStudentName(studentName);
  };
  
  const handleSaveName = () => {
    if (tempStudentName.trim()) {
      localStorage.setItem('studentName', tempStudentName.trim());
      setStudentName(tempStudentName.trim());
      setEditingName(false);
    }
  };
  
  const handleCancelEdit = () => {
    setEditingName(false);
    setTempStudentName(studentName);
  };
  
  const handleNameChange = (e) => {
    setTempStudentName(e.target.value);
  };
  
  const getFileIcon = (fileType) => {
    if (!fileType) return <FaFileImage />;
    if (fileType.includes('pdf')) return <FaFilePdf />;
    if (fileType.includes('word') || fileType.includes('document')) return <FaFileWord />;
    return <FaFileImage />;
  };
  
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];
  
  const SubmissionModal = () => {
    if (!showSubmissionModal || !currentAssignment) return null;
    
    return (
      <div className="modal-overlay">
        <motion.div 
          className="submission-modal"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <div className="modal-header">
            <h3>Submit Assignment: {currentAssignment.title}</h3>
            <button onClick={() => setShowSubmissionModal(false)} className="close-btn">×</button>
          </div>
          
          <div className="modal-body">
            <div className="form-group">
              <label>Student Name</label>
              <div className="student-name-display">
                <FaUser className="icon" />
                <span>{studentName}</span>
              </div>
            </div>
            
            <div className="form-group">
              <label>Add a comment (optional)</label>
              <textarea 
                value={submissionText}
                onChange={(e) => setSubmissionText(e.target.value)}
                rows="3"
                placeholder="Add any notes about your submission..."
              />
            </div>
            
            <div className="form-group">
              <label>Upload File (PDF, DOC, etc.)</label>
              <div className="file-upload">
                <input 
                  type="file" 
                  id="file-upload" 
                  onChange={handleFileChange}
                  accept=".pdf,.doc,.docx,.txt,.jpg,.png"
                />
                <label htmlFor="file-upload" className="file-upload-btn">
                  <FaUpload /> Choose File
                </label>
                <span className="file-name">
                  {selectedFile ? selectedFile.name : 'No file chosen'}
                </span>
              </div>
            </div>
          </div>
          
          <div className="modal-footer">
            <button 
              className="btn-cancel" 
              onClick={() => setShowSubmissionModal(false)}
            >
              Cancel
            </button>
            <button 
              className="btn-submit" 
              onClick={submitAssignmentWithFile}
            >
              Submit Assignment
            </button>
          </div>
        </motion.div>
      </div>
    );
  };
  
  if (loading) {
    return (
      <div className="dashboard-container">
        <Sidebar />
        <main className="main-content">
          <div className="loading-container">
            <div className="spinner"></div>
            <p>Loading your dashboard...</p>
          </div>
        </main>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="dashboard-container">
        <Sidebar />
        <main className="main-content">
          <div className="error-container">
            <h2>Error</h2>
            <p>{error}</p>
            <button className="refresh-button" onClick={handleRefresh}>
              <FaSync /> Try Again
            </button>
          </div>
        </main>
      </div>
    );
  }
  
  return (
    <div className="dashboard-container">
      <Sidebar />
      <main className="main-content">
        <motion.h1
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          👋 Welcome to your Student Dashboard!
        </motion.h1>
        <p>Stay updated with your progress and school updates.</p>
        
        <div className="refresh-container">
          <button className="refresh-button" onClick={handleRefresh}>
            <FaSync /> Refresh Data
          </button>
          <small>Last updated: {lastUpdated.toLocaleTimeString()}</small>
        </div>
        
        <section className="summary-cards">
          <motion.div className="card student-name-card" whileHover={{ scale: 1.05 }}>
            <FaUser className="card-icon" />
            <h3>Student Name</h3>
            {editingName ? (
              <div className="name-edit-container">
                <input
                  type="text"
                  value={tempStudentName}
                  onChange={handleNameChange}
                  placeholder="Enter your name"
                  autoFocus
                />
                <div className="name-edit-buttons">
                  <button className="save-name-btn" onClick={handleSaveName}>
                    Save
                  </button>
                  <button className="cancel-name-btn" onClick={handleCancelEdit}>
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="name-display-container">
                <p>{studentName}</p>
                <button className="edit-name-btn" onClick={handleEditName}>
                  <FaEdit /> Edit
                </button>
              </div>
            )}
          </motion.div>
          <motion.div className="card" whileHover={{ scale: 1.05 }}>
            <FaMoneyCheckAlt className="card-icon" />
            <h3>Paid Fee</h3>
            <p>₹{paidFee}</p>
          </motion.div>
          <motion.div className="card" whileHover={{ scale: 1.05 }}>
            <FaBook className="card-icon" />
            <h3>Assignments</h3>
            <p>{assignments.length}</p>
          </motion.div>
          <motion.div className="card" whileHover={{ scale: 1.05 }}>
            <FaChartLine className="card-icon" />
            <h3>Performance</h3>
            <p>87%</p>
          </motion.div>
        </section>
        
        <motion.section
          className="dashboard-section performance-section"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h2><FaTrophy /> Performance Overview</h2>
          <div className="performance-container">
            <div className="chart-container">
              <h3>Subject-wise Performance</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={performanceData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="score" fill="#8884d8" />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="chart-container">
              <h3>Attendance This Week</h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={attendanceData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="present"
                    nameKey="name"
                    label={({ name, present }) => `${name}: ${present ? 'Present' : 'Absent'}`}
                  >
                    {attendanceData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.present ? '#00C49F' : '#FF8042'} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </motion.section>
        
        {upcomingDeadlines.length > 0 && (
          <motion.section
            className="dashboard-section deadlines-section"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <h2><FaCalendarAlt /> Upcoming Deadlines</h2>
            <div className="deadlines-container">
              {upcomingDeadlines.map((assignment) => {
                const daysRemaining = getDaysRemaining(assignment.dueDate);
                let daysText = '';
                if (typeof daysRemaining === 'number') {
                  if (daysRemaining < 0) {
                    daysText = 'Overdue';
                  } else if (daysRemaining === 0) {
                    daysText = 'Due today';
                  } else {
                    daysText = `Due in ${daysRemaining} days`;
                  }
                } else {
                  daysText = 'Invalid date';
                }
                
                return (
                  <motion.div
                    key={assignment.id}
                    className={`deadline-card priority-${assignment.priority ? assignment.priority.toLowerCase() : 'medium'}`}
                    whileHover={{ scale: 1.03 }}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="deadline-header">
                      <span className="deadline-title">{assignment.title}</span>
                      {getPriorityIcon(assignment.priority)}
                    </div>
                    <div className="deadline-details">
                      <span className="deadline-subject">{assignment.subject}</span>
                      <span className="deadline-due">
                        {daysText}
                      </span>
                    </div>
                    <div className="deadline-date">
                      {assignment.dueDate ? new Date(assignment.dueDate).toLocaleDateString() : 'No due date'}
                    </div>
                    {!isAssignmentSubmitted(assignment.id) && (
                      <button 
                        className="submit-button"
                        onClick={() => handleSubmitAssignment(assignment)}
                      >
                        <FaUpload /> Submit Assignment
                      </button>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </motion.section>
        )}
        
        <motion.section
          className="dashboard-section assignments-section"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h2><FaClipboardList /> Your Assignments</h2>
          {assignments.length > 0 ? (
            <div className="assignments-container">
              {assignments.map((assignment) => (
                <motion.div
                  key={assignment.id}
                  className={`assignment-card priority-${assignment.priority ? assignment.priority.toLowerCase() : 'medium'}`}
                  whileHover={{ scale: 1.02 }}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="assignment-header">
                    <div className="assignment-title-container">
                      <h3 className="assignment-title">{assignment.title}</h3>
                      <span className="assignment-subject">{assignment.subject}</span>
                    </div>
                    {getPriorityIcon(assignment.priority)}
                  </div>
                  <div className="assignment-details">
                    <div className="assignment-due-date">
                      <FaCalendarAlt className="icon" />
                      <span>Due: {assignment.dueDate ? new Date(assignment.dueDate).toLocaleDateString() : 'No due date'}</span>
                    </div>
                    <div className="assignment-status">
                      {isAssignmentSubmitted(assignment.id) ? (
                        <span className="status submitted">Submitted</span>
                      ) : (
                        <span className="status pending">Pending</span>
                      )}
                    </div>
                  </div>
                  {assignment.description && (
                    <p className="assignment-description">{assignment.description}</p>
                  )}
                  {!isAssignmentSubmitted(assignment.id) && (
                    <button 
                      className="submit-button"
                      onClick={() => handleSubmitAssignment(assignment)}
                    >
                      <FaUpload /> Submit Assignment
                    </button>
                  )}
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="no-assignments-message">
              <p>No assignments assigned to you yet.</p>
              <button className="refresh-button" onClick={handleRefresh}>
                <FaSync /> Refresh Data
              </button>
            </div>
          )}
        </motion.section>
        
        <motion.section
          className="dashboard-section"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <h2><FaBullhorn /> Notices</h2>
          {notices.length > 0 ? (
            <div className="notices-container">
              {notices.map((notice) => (
                <motion.div
                  key={notice.id}
                  className={`notice-item priority-${notice.priority ? notice.priority.toLowerCase() : 'medium'}`}
                  whileHover={{ scale: 1.02 }}
                  initial={{ x: -100, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 100, damping: 10 }}
                >
                  <div className="notice-header">
                    <h3>{notice.title}</h3>
                    {getPriorityIcon(notice.priority)}
                  </div>
                  <p>{notice.description || notice.content}</p>
                  <small>Date: {notice.startDate ? new Date(notice.startDate).toLocaleDateString() : 'No date'}</small>
                </motion.div>
              ))}
            </div>
          ) : (
            <p>No new notices at this time.</p>
          )}
        </motion.section>
        
        <SubmissionModal />
      </main>
    </div>
  );
}

export default StudentDashboard;