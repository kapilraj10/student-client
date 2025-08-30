/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import TeacherSidebar from './TeacherSidebar';
import './TeacherDashboard.css';
import { 
  FaBook, FaUsers, FaCalendarCheck, FaBullhorn, FaChalkboardTeacher, FaPlus, 
  FaClock, FaBell, FaUserGraduate, FaStar, FaCheckCircle, FaExclamationTriangle,
  FaFilePdf, FaFileWord, FaFileImage, FaDownload, FaEye, FaTimes
} from 'react-icons/fa';
import { motion } from 'framer-motion';

const TeacherDashboard = () => {
    const [isMobile, setIsMobile] = useState(false);
    const [showMobileMenu, setShowMobileMenu] = useState(false);
    const [notices, setNotices] = useState([]);
    const [courses, setCourses] = useState([]);
    const [studentsCount, setStudentsCount] = useState(0);
    const [assignments, setAssignments] = useState([]);
    const [submissions, setSubmissions] = useState([]);
    const [showAssignmentForm, setShowAssignmentForm] = useState(false);
    const [showNoticeForm, setShowNoticeForm] = useState(false);
    const [newAssignment, setNewAssignment] = useState({
        title: '',
        subject: '',
        dueDate: '',
        description: '',
        grade: '',
        priority: 'medium'
    });
    const [newNotice, setNewNotice] = useState({
        title: '',
        content: '',
        eventFor: 'all',
        grade: '',
        priority: 'normal'
    });
    const [recentActivities, setRecentActivities] = useState([]);
    const [selectedSubmission, setSelectedSubmission] = useState(null);
    const [showSubmissionModal, setShowSubmissionModal] = useState(false);
    
    const toggleMobileMenu = () => {
        setShowMobileMenu(!showMobileMenu);
    };
    
    const handleAssignmentInputChange = (e) => {
        const { name, value } = e.target;
        setNewAssignment(prev => ({
            ...prev,
            [name]: value
        }));
    };
    
    const handleNoticeInputChange = (e) => {
        const { name, value } = e.target;
        setNewNotice(prev => ({
            ...prev,
            [name]: value
        }));
    };
    
    const handleSubmitAssignment = (e) => {
        e.preventDefault();
        
        const assignment = {
            id: Date.now().toString(),
            title: newAssignment.title,
            subject: newAssignment.subject,
            dueDate: newAssignment.dueDate,
            description: newAssignment.description,
            grade: String(newAssignment.grade),
            priority: newAssignment.priority,
            status: 'Pending',
            createdAt: new Date().toISOString()
        };
        
        const existingAssignments = JSON.parse(localStorage.getItem('assignments')) || [];
        const updatedAssignments = [...existingAssignments, assignment];
        
        localStorage.setItem('assignments', JSON.stringify(updatedAssignments));
        setAssignments(updatedAssignments);
        
        const activity = {
            id: Date.now(),
            type: 'assignment',
            title: `Created assignment: ${assignment.title}`,
            timestamp: new Date()
        };
        const updatedActivities = [activity, ...recentActivities];
        setRecentActivities(updatedActivities.slice(0, 5));
        localStorage.setItem('recentActivities', JSON.stringify(updatedActivities));
        
        setNewAssignment({
            title: '',
            subject: '',
            dueDate: '',
            description: '',
            grade: '',
            priority: 'medium'
        });
        setShowAssignmentForm(false);
        
        window.dispatchEvent(new StorageEvent('storage', {
            key: 'assignments',
            newValue: JSON.stringify(updatedAssignments),
            url: window.location.href
        }));
    };
    
    const handleSubmitNotice = (e) => {
        e.preventDefault();
        const notice = {
            id: Date.now().toString(),
            title: newNotice.title,
            description: newNotice.content,
            content: newNotice.content,
            eventFor: newNotice.eventFor,
            grade: newNotice.grade,
            priority: newNotice.priority,
            startDate: new Date().toISOString().split('T')[0],
            createdAt: new Date().toISOString()
        };
        
        const existingNotices = JSON.parse(localStorage.getItem('notices')) || [];
        const updatedNotices = [notice, ...existingNotices];
        
        localStorage.setItem('notices', JSON.stringify(updatedNotices));
        setNotices(updatedNotices);
        
        const activity = {
            id: Date.now(),
            type: 'notice',
            title: `Posted notice: ${notice.title}`,
            timestamp: new Date()
        };
        const updatedActivities = [activity, ...recentActivities];
        setRecentActivities(updatedActivities.slice(0, 5));
        localStorage.setItem('recentActivities', JSON.stringify(updatedActivities));
        
        setNewNotice({
            title: '',
            content: '',
            eventFor: 'all',
            grade: '',
            priority: 'normal'
        });
        setShowNoticeForm(false);
        
        window.dispatchEvent(new StorageEvent('storage', {
            key: 'notices',
            newValue: JSON.stringify(updatedNotices),
            url: window.location.href
        }));
    };
    
    const loadDataFromStorage = () => {
        const savedAssignments = JSON.parse(localStorage.getItem('assignments')) || [];
        setAssignments(savedAssignments);
        
        const savedNotices = JSON.parse(localStorage.getItem('notices')) || [];
        setNotices(savedNotices);
        
        const savedSubmissions = JSON.parse(localStorage.getItem('submissions')) || [];
        setSubmissions(savedSubmissions);
        
        const savedActivities = JSON.parse(localStorage.getItem('recentActivities')) || [];
        setRecentActivities(savedActivities);
    };
    
    useEffect(() => {
        const handleResize = () => {
            setIsMobile(window.innerWidth <= 768);
        };
        handleResize();
        window.addEventListener('resize', handleResize);
        
        loadDataFromStorage();
        
        setCourses([
            { _id: 'c1', name: 'Mathematics 101', students: 25 },
            { _id: 'c2', name: 'Physics 201', students: 20 },
            { _id: 'c3', name: 'Chemistry 101', students: 22 }
        ]);
        
        setStudentsCount(67);
        
        const handleStorageChange = (e) => {
            if (e.key === 'assignments' || e.key === 'notices' || e.key === 'submissions') {
                loadDataFromStorage();
            }
        };
        
        window.addEventListener('storage', handleStorageChange);
        
        const intervalId = setInterval(loadDataFromStorage, 5000);
        
        return () => {
            window.removeEventListener('resize', handleResize);
            window.removeEventListener('storage', handleStorageChange);
            clearInterval(intervalId);
        };
    }, []);
    
    const upcomingDeadlines = assignments.filter(assignment => {
        const dueDate = new Date(assignment.dueDate);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        dueDate.setHours(0, 0, 0, 0);
        return dueDate >= today;
    }).sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate)).slice(0, 3);
    
    const getPriorityIcon = (priority) => {
        switch(priority ? priority.toLowerCase() : 'medium') {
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
    
    const getSubmissionsForAssignment = (assignmentId) => {
        return submissions.filter(sub => sub.assignmentId === assignmentId);
    };
    
    const formatFileSize = (bytes) => {
        if (!bytes) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };
    
    const getFileIcon = (fileType) => {
        if (!fileType) return <FaFileImage />;
        if (fileType.includes('pdf')) return <FaFilePdf />;
        if (fileType.includes('word') || fileType.includes('document')) return <FaFileWord />;
        return <FaFileImage />;
    };
    
    const downloadFile = (submission) => {
        // In a real application, this would download the actual file
        // For now, we'll simulate opening the file in a new tab
        const fileUrl = submission.fileData || 'data:application/octet-stream;base64,';
        const newWindow = window.open();
        if (newWindow) {
            newWindow.document.write(`
                <html>
                    <head>
                        <title>${submission.fileName || 'Document'}</title>
                        <style>
                            body { font-family: Arial, sans-serif; padding: 20px; }
                            .header { margin-bottom: 20px; }
                            .content { 
                                border: 1px solid #ddd; 
                                padding: 20px; 
                                border-radius: 5px;
                                background-color: #f9f9f9;
                            }
                            .file-info { 
                                margin-bottom: 20px; 
                                color: #666;
                            }
                            .file-content { 
                                white-space: pre-wrap; 
                                word-wrap: break-word;
                            }
                            .text-content { 
                                background-color: white; 
                                padding: 15px; 
                                border-radius: 5px;
                                border: 1px solid #eee;
                            }
                        </style>
                    </head>
                    <body>
                        <div class="header">
                            <h1>${submission.fileName || 'Submitted Document'}</h1>
                            <div class="file-info">
                                <p><strong>Student:</strong> ${submission.studentName || 'Unknown Student'}</p>
                                <p><strong>Submitted:</strong> ${new Date(submission.submissionDate).toLocaleString()}</p>
                                <p><strong>File Type:</strong> ${submission.fileType || 'Unknown'}</p>
                                <p><strong>File Size:</strong> ${formatFileSize(submission.fileSize)}</p>
                            </div>
                        </div>
                        <div class="content">
                            ${submission.text ? 
                                `<div class="text-content">${submission.text}</div>` : 
                                `<p><em>No text content provided. This is a file submission.</em></p>`
                            }
                        </div>
                    </body>
                </html>
            `);
            newWindow.document.close();
        } else {
            alert('Please allow popups to view the document.');
        }
    };
    
    const openSubmissionModal = (submission) => {
        setSelectedSubmission(submission);
        setShowSubmissionModal(true);
    };
    
    const closeSubmissionModal = () => {
        setShowSubmissionModal(false);
        setSelectedSubmission(null);
    };
    
    const viewAssignmentDetails = (assignmentId) => {
        const assignment = assignments.find(a => a.id === assignmentId);
        if (assignment) {
            const assignmentSubmissions = getSubmissionsForAssignment(assignmentId);
            const newWindow = window.open();
            if (newWindow) {
                newWindow.document.write(`
                    <html>
                        <head>
                            <title>Assignment: ${assignment.title}</title>
                            <style>
                                body { font-family: Arial, sans-serif; padding: 20px; }
                                .header { margin-bottom: 20px; border-bottom: 1px solid #eee; padding-bottom: 15px; }
                                .assignment-info { margin-bottom: 20px; }
                                .submissions { margin-top: 30px; }
                                .submission-item { 
                                    border: 1px solid #ddd; 
                                    padding: 15px; 
                                    margin-bottom: 15px; 
                                    border-radius: 5px;
                                    background-color: #f9f9f9;
                                }
                                .submission-header { 
                                    display: flex; 
                                    justify-content: space-between; 
                                    margin-bottom: 10px; 
                                }
                                .btn { 
                                    padding: 8px 15px; 
                                    margin-right: 10px; 
                                    border: none; 
                                    border-radius: 4px; 
                                    cursor: pointer;
                                    text-decoration: none;
                                    display: inline-block;
                                }
                                .btn-primary { background-color: #007bff; color: white; }
                                .btn-secondary { background-color: #6c757d; color: white; }
                                .file-info { display: flex; align-items: center; margin-top: 10px; }
                                .file-icon { margin-right: 10px; font-size: 24px; }
                            </style>
                        </head>
                        <body>
                            <div class="header">
                                <h1>Assignment: ${assignment.title}</h1>
                                <div class="assignment-info">
                                    <p><strong>Subject:</strong> ${assignment.subject}</p>
                                    <p><strong>Grade:</strong> ${assignment.grade}</p>
                                    <p><strong>Due Date:</strong> ${new Date(assignment.dueDate).toLocaleDateString()}</p>
                                    <p><strong>Description:</strong> ${assignment.description}</p>
                                    <p><strong>Priority:</strong> ${assignment.priority}</p>
                                </div>
                            </div>
                            
                            <div class="submissions">
                                <h2>Student Submissions (${assignmentSubmissions.length})</h2>
                                ${assignmentSubmissions.length > 0 ? 
                                    assignmentSubmissions.map(sub => `
                                        <div class="submission-item">
                                            <div class="submission-header">
                                                <h3>${sub.studentName || 'Unknown Student'}</h3>
                                                <span>${new Date(sub.submissionDate).toLocaleDateString()}</span>
                                            </div>
                                            ${sub.text ? `<p><strong>Text Submission:</strong> ${sub.text}</p>` : ''}
                                            ${sub.fileName ? `
                                                <div class="file-info">
                                                    <div class="file-icon">
                                                        ${sub.fileType && sub.fileType.includes('pdf') ? 
                                                            '<i class="fa fa-file-pdf" style="color: red;"></i>' : 
                                                            sub.fileType && (sub.fileType.includes('word') || sub.fileType.includes('document')) ? 
                                                            '<i class="fa fa-file-word" style="color: blue;"></i>' : 
                                                            '<i class="fa fa-file-image" style="color: green;"></i>'
                                                        }
                                                    </div>
                                                    <div>
                                                        <div>${sub.fileName}</div>
                                                        <div>${formatFileSize(sub.fileSize)}</div>
                                                    </div>
                                                </div>
                                            ` : ''}
                                            <div style="margin-top: 15px;">
                                                <button class="btn btn-primary" onclick="window.open('data:application/octet-stream;base64,${sub.fileData || ''}', '_blank')">View File</button>
                                                <button class="btn btn-secondary" onclick="window.print()">Print</button>
                                            </div>
                                        </div>
                                    `).join('') : 
                                    '<p>No submissions yet.</p>'
                                }
                            </div>
                        </body>
                    </html>
                `);
                newWindow.document.close();
            } else {
                alert('Please allow popups to view the assignment details.');
            }
        }
    };
    
    return (
        <div className="dashboard-container">
            <TeacherSidebar
                showMobileMenu={showMobileMenu}
                isMobile={isMobile}
                toggleMobileMenu={toggleMobileMenu}
            />
            <main className="main-content">
                {isMobile && (
                    <button className="mobile-menu-button" onClick={toggleMobileMenu}>
                        ☰
                    </button>
                )}
                <motion.h1
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                >
                    👋 Welcome to your Teacher Dashboard!
                </motion.h1>
                <p>Manage your courses, students, and school activities.</p>
                
                <section className="summary-cards">
                    <motion.div className="card" whileHover={{ scale: 1.05 }}>
                        <FaChalkboardTeacher className="card-icon" />
                        <h3>Courses Taught</h3>
                        <p>{courses.length}</p>
                    </motion.div>
                    <motion.div className="card" whileHover={{ scale: 1.05 }}>
                        <FaUsers className="card-icon" />
                        <h3>Total Students</h3>
                        <p>{studentsCount}</p>
                    </motion.div>
                    <motion.div className="card" whileHover={{ scale: 1.05 }}>
                        <FaBook className="card-icon" />
                        <h3>Total Assignments</h3>
                        <p>{assignments.length}</p>
                    </motion.div>
                    <motion.div className="card" whileHover={{ scale: 1.05 }}>
                        <FaBell className="card-icon" />
                        <h3>Notices</h3>
                        <p>{notices.length}</p>
                    </motion.div>
                </section>
                
                <motion.section
                    className="dashboard-section"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                >
                    <div className="section-header">
                        <h2><FaBook /> Manage Assignments</h2>
                        <motion.button 
                            className="btn-primary"
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setShowAssignmentForm(!showAssignmentForm)}
                        >
                            <FaPlus /> {showAssignmentForm ? 'Cancel' : 'New Assignment'}
                        </motion.button>
                    </div>
                    
                    {showAssignmentForm && (
                        <motion.div 
                            className="assignment-form"
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                        >
                            <form onSubmit={handleSubmitAssignment}>
                                <div className="form-group">
                                    <label>Assignment Title</label>
                                    <input
                                        type="text"
                                        name="title"
                                        value={newAssignment.title}
                                        onChange={handleAssignmentInputChange}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Subject</label>
                                    <input
                                        type="text"
                                        name="subject"
                                        value={newAssignment.subject}
                                        onChange={handleAssignmentInputChange}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Grade</label>
                                    <select
                                        name="grade"
                                        value={newAssignment.grade}
                                        onChange={handleAssignmentInputChange}
                                        required
                                    >
                                        <option value="">Select Grade</option>
                                        {[...Array(10)].map((_, i) => (
                                            <option key={i+1} value={String(i+1)}>Grade {i+1}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Priority</label>
                                    <select
                                        name="priority"
                                        value={newAssignment.priority}
                                        onChange={handleAssignmentInputChange}
                                        required
                                    >
                                        <option value="high">High</option>
                                        <option value="medium">Medium</option>
                                        <option value="low">Low</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Due Date</label>
                                    <input
                                        type="date"
                                        name="dueDate"
                                        value={newAssignment.dueDate}
                                        onChange={handleAssignmentInputChange}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Description</label>
                                    <textarea
                                        name="description"
                                        value={newAssignment.description}
                                        onChange={handleAssignmentInputChange}
                                        rows="3"
                                    ></textarea>
                                </div>
                                <button type="submit" className="btn-submit">Create Assignment</button>
                            </form>
                        </motion.div>
                    )}
                    
                    <div className="assignments-list-container">
                        <h3>Your Assignments</h3>
                        {assignments.length > 0 ? (
                            <ul className="assignments-list">
                                {assignments.map((assignment) => (
                                    <motion.li
                                        key={assignment.id}
                                        className={`assignment-item priority-${assignment.priority}`}
                                        whileHover={{ x: 5 }}
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ duration: 0.3 }}
                                    >
                                        <div className="assignment-header">
                                            <span className="assignment-title">{assignment.title}</span>
                                            <span className="assignment-grade">Grade {assignment.grade}</span>
                                        </div>
                                        <div className="assignment-details">
                                            <span className="assignment-subject">({assignment.subject})</span> - 
                                            Due: {new Date(assignment.dueDate).toLocaleDateString()}
                                        </div>
                                        <p className="assignment-description">{assignment.description}</p>
                                        <span className={`assignment-status ${assignment.status.toLowerCase()}`}>
                                            {assignment.status}
                                        </span>
                                        
                                        <div className="submissions-section">
                                            <h4>Submissions ({getSubmissionsForAssignment(assignment.id).length})</h4>
                                            {getSubmissionsForAssignment(assignment.id).length > 0 ? (
                                                <div className="submissions-list">
                                                    {getSubmissionsForAssignment(assignment.id).map(submission => (
                                                        <div key={submission.id} className="submission-item">
                                                            <div className="submission-header">
                                                                <span className="student-name">{submission.studentName || 'Unknown Student'}</span>
                                                                <span className="submission-date">
                                                                    {new Date(submission.submissionDate).toLocaleDateString()}
                                                                </span>
                                                            </div>
                                                            
                                                            {submission.text && (
                                                                <div className="submission-text">
                                                                    <p>{submission.text}</p>
                                                                </div>
                                                            )}
                                                            
                                                            {submission.fileName && (
                                                                <div className="submission-file">
                                                                    <div className="file-info">
                                                                        <div className="file-icon">
                                                                            {getFileIcon(submission.fileType)}
                                                                        </div>
                                                                        <div className="file-details">
                                                                            <span className="file-name">{submission.fileName}</span>
                                                                            <span className="file-size">{formatFileSize(submission.fileSize)}</span>
                                                                        </div>
                                                                    </div>
                                                                    <div className="file-actions">
                                                                        <button 
                                                                            className="view-btn"
                                                                            onClick={() => openSubmissionModal(submission)}
                                                                        >
                                                                            <FaEye /> View
                                                                        </button>
                                                                        <button 
                                                                            className="download-btn"
                                                                            onClick={() => downloadFile(submission)}
                                                                        >
                                                                            <FaDownload /> Download
                                                                        </button>
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : (
                                                <p className="no-submissions">No submissions yet</p>
                                            )}
                                            
                                            <button 
                                                className="view-assignment-btn"
                                                onClick={() => viewAssignmentDetails(assignment.id)}
                                            >
                                                <FaEye /> View Full Assignment Details
                                            </button>
                                        </div>
                                    </motion.li>
                                ))}
                            </ul>
                        ) : (
                            <p>No assignments created yet.</p>
                        )}
                    </div>
                </motion.section>
                
                <motion.section
                    className="dashboard-section"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.25 }}
                >
                    <div className="section-header">
                        <h2><FaBell /> Manage Notices</h2>
                        <motion.button 
                            className="btn-primary"
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setShowNoticeForm(!showNoticeForm)}
                        >
                            <FaPlus /> {showNoticeForm ? 'Cancel' : 'New Notice'}
                        </motion.button>
                    </div>
                    
                    {showNoticeForm && (
                        <motion.div 
                            className="notice-form"
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                        >
                            <form onSubmit={handleSubmitNotice}>
                                <div className="form-group">
                                    <label>Notice Title</label>
                                    <input
                                        type="text"
                                        name="title"
                                        value={newNotice.title}
                                        onChange={handleNoticeInputChange}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Content</label>
                                    <textarea
                                        name="content"
                                        value={newNotice.content}
                                        onChange={handleNoticeInputChange}
                                        rows="3"
                                        required
                                    ></textarea>
                                </div>
                                <div className="form-group">
                                    <label>Target Audience</label>
                                    <select
                                        name="eventFor"
                                        value={newNotice.eventFor}
                                        onChange={handleNoticeInputChange}
                                        required
                                    >
                                        <option value="all">Everyone</option>
                                        <option value="students">Students</option>
                                        <option value="faculty">Faculty</option>
                                        <option value="parents">Parents</option>
                                    </select>
                                </div>
                                {newNotice.eventFor === 'students' && (
                                    <div className="form-group">
                                        <label>Specific Grade (Optional)</label>
                                        <select
                                            name="grade"
                                            value={newNotice.grade}
                                            onChange={handleNoticeInputChange}
                                        >
                                            <option value="">All Grades</option>
                                            {[...Array(10)].map((_, i) => (
                                                <option key={i+1} value={String(i+1)}>Grade {i+1}</option>
                                            ))}
                                        </select>
                                    </div>
                                )}
                                <div className="form-group">
                                    <label>Priority</label>
                                    <select
                                        name="priority"
                                        value={newNotice.priority}
                                        onChange={handleNoticeInputChange}
                                        required
                                    >
                                        <option value="normal">Normal</option>
                                        <option value="high">High</option>
                                        <option value="urgent">Urgent</option>
                                    </select>
                                </div>
                                <button type="submit" className="btn-submit">Post Notice</button>
                            </form>
                        </motion.div>
                    )}
                    
                    <div className="notices-list-container">
                        <h3>Your Notices</h3>
                        {notices.length > 0 ? (
                            <ul className="notices-list">
                                {notices.map((notice) => (
                                    <motion.li
                                        key={notice.id}
                                        className={`notice-item priority-${notice.priority}`}
                                        whileHover={{ x: 5 }}
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ duration: 0.3 }}
                                    >
                                        <div className="notice-header">
                                            <span className="notice-title">{notice.title}</span>
                                            <span className="notice-audience">
                                                {notice.eventFor === 'all' ? 'Everyone' : 
                                                 notice.eventFor === 'students' ? `Students${notice.grade ? ` (Grade ${notice.grade})` : ''}` :
                                                 notice.eventFor === 'faculty' ? 'Faculty' :
                                                 notice.eventFor === 'parents' ? 'Parents' : ''}
                                            </span>
                                        </div>
                                        <p className="notice-content">{notice.description || notice.content}</p>
                                        <span className="notice-date">
                                            Posted: {formatDate(notice.startDate)}
                                        </span>
                                    </motion.li>
                                ))}
                            </ul>
                        ) : (
                            <p>No notices created yet.</p>
                        )}
                    </div>
                </motion.section>
                
                <motion.section
                    className="dashboard-section"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                >
                    <h2><FaClock /> Upcoming Deadlines</h2>
                    {upcomingDeadlines.length > 0 ? (
                        <div className="deadlines-container">
                            {upcomingDeadlines.map((assignment) => (
                                <motion.div
                                    key={assignment.id}
                                    className={`deadline-card priority-${assignment.priority}`}
                                    whileHover={{ scale: 1.03 }}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ duration: 0.3 }}
                                >
                                    <div className="deadline-header">
                                        <span className="deadline-title">{assignment.title}</span>
                                    </div>
                                    <div className="deadline-details">
                                        <span className="deadline-subject">{assignment.subject}</span>
                                        <span className="deadline-due">
                                            Due: {new Date(assignment.dueDate).toLocaleDateString()}
                                        </span>
                                    </div>
                                    <div className="deadline-grade">
                                        Grade {assignment.grade}
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    ) : (
                        <p>No upcoming deadlines.</p>
                    )}
                </motion.section>
                
                <motion.section
                    className="dashboard-section"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                >
                    <h2><FaStar /> Recent Activities</h2>
                    {recentActivities.length > 0 ? (
                        <div className="activities-container">
                            {recentActivities.map((activity) => (
                                <motion.div
                                    key={activity.id}
                                    className="activity-item"
                                    whileHover={{ x: 5 }}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ duration: 0.3 }}
                                >
                                    <div className="activity-icon">
                                        {activity.type === 'assignment' ? <FaBook /> : <FaBell />}
                                    </div>
                                    <div className="activity-content">
                                        <h4>{activity.title}</h4>
                                        <p>{new Date(activity.timestamp).toLocaleString()}</p>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    ) : (
                        <p>No recent activities.</p>
                    )}
                </motion.section>
            </main>
            
            {/* Submission Modal */}
            {showSubmissionModal && selectedSubmission && (
                <div className="modal-overlay">
                    <motion.div 
                        className="submission-modal"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                    >
                        <div className="modal-header">
                            <h3>Assignment Submission</h3>
                            <button onClick={closeSubmissionModal} className="close-btn">
                                <FaTimes />
                            </button>
                        </div>
                        
                        <div className="modal-body">
                            <div className="submission-details">
                                <div className="detail-row">
                                    <span className="detail-label">Student Name:</span>
                                    <span className="detail-value">{selectedSubmission.studentName || 'Unknown Student'}</span>
                                </div>
                                <div className="detail-row">
                                    <span className="detail-label">Submission Date:</span>
                                    <span className="detail-value">{new Date(selectedSubmission.submissionDate).toLocaleString()}</span>
                                </div>
                                <div className="detail-row">
                                    <span className="detail-label">Status:</span>
                                    <span className="detail-value status-submitted">Submitted</span>
                                </div>
                            </div>
                            
                            {selectedSubmission.text && (
                                <div className="submission-text-content">
                                    <h4>Text Submission:</h4>
                                    <div className="text-content">
                                        {selectedSubmission.text}
                                    </div>
                                </div>
                            )}
                            
                            {selectedSubmission.fileName && (
                                <div className="submission-file-content">
                                    <h4>File Submission:</h4>
                                    <div className="file-info">
                                        <div className="file-icon-large">
                                            {getFileIcon(selectedSubmission.fileType)}
                                        </div>
                                        <div className="file-details">
                                            <div className="file-name">{selectedSubmission.fileName}</div>
                                            <div className="file-meta">
                                                <span>{selectedSubmission.fileType || 'Unknown Type'}</span>
                                                <span>{formatFileSize(selectedSubmission.fileSize)}</span>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <div className="file-preview">
                                        <p>This is a preview of the submitted file. In a real application, the actual file content would be displayed here.</p>
                                        <div className="preview-placeholder">
                                            {selectedSubmission.fileType && selectedSubmission.fileType.includes('pdf') ? (
                                                <div className="pdf-preview">
                                                    <FaFilePdf className="pdf-icon" />
                                                    <p>PDF Document Preview</p>
                                                </div>
                                            ) : selectedSubmission.fileType && (selectedSubmission.fileType.includes('word') || selectedSubmission.fileType.includes('document')) ? (
                                                <div className="doc-preview">
                                                    <FaFileWord className="doc-icon" />
                                                    <p>Word Document Preview</p>
                                                </div>
                                            ) : (
                                                <div className="image-preview">
                                                    <FaFileImage className="image-icon" />
                                                    <p>Image File Preview</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                        
                        <div className="modal-footer">
                            <button 
                                className="btn-cancel" 
                                onClick={closeSubmissionModal}
                            >
                                Close
                            </button>
                            <button 
                                className="btn-download" 
                                onClick={() => {
                                    downloadFile(selectedSubmission);
                                    closeSubmissionModal();
                                }}
                            >
                                <FaDownload /> Download
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </div>
    );
};

export default TeacherDashboard;