/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from 'react';
import TeacherSidebar from './TeacherSidebar';
import './TeacherCourses.css';
import { FaBook, FaUsers, FaCalendarCheck, FaBullhorn, FaChalkboardTeacher, FaPlus, FaEdit, FaTrash, FaCheck, FaPaperclip, FaChartLine, FaUserFriends, FaEnvelope, FaEye } from 'react-icons/fa';

const TeacherCourses = () => {
  // State for courses
  const [courses, setCourses] = useState([
    { id: 1, name: 'Introduction to React', students: 32, progress: 75, lastUpdated: '2023-05-15' },
    { id: 2, name: 'Advanced JavaScript', students: 28, progress: 60, lastUpdated: '2023-05-10' },
    { id: 3, name: 'Web Development Fundamentals', students: 45, progress: 90, lastUpdated: '2023-05-12' },
  ]);
  
  // State for assignments (loaded from localStorage)
  const [assignments, setAssignments] = useState([]);
  
  // State for recent activities
  const [activities] = useState([
    { id: 1, action: 'New assignment submitted', course: 'Introduction to React', student: 'John Doe', time: '2 hours ago' },
    { id: 2, action: 'Course material uploaded', course: 'Advanced JavaScript', student: 'N/A', time: '1 day ago' },
    { id: 3, action: 'Student enrolled', course: 'Web Development Fundamentals', student: 'Jane Smith', time: '2 days ago' },
  ]);
  
  // State for announcements
  const [announcements, setAnnouncements] = useState([]);
  
  // State for pending tasks
  const [tasks, setTasks] = useState([
    { id: 1, task: 'Grade Assignment 2', course: 'Introduction to React', due: '2023-05-18', priority: 'high' },
    { id: 2, task: 'Update course materials', course: 'Advanced JavaScript', due: '2023-05-20', priority: 'medium' },
    { id: 3, task: 'Respond to student queries', course: 'Web Development Fundamentals', due: '2023-05-17', priority: 'low' },
  ]);
  
  // State for new announcement form
  const [newAnnouncement, setNewAnnouncement] = useState({ 
    title: '', 
    content: '', 
    eventFor: 'all',
    grade: '',
    priority: 'medium'
  });
  
  // State for assignment form
  const [newAssignment, setNewAssignment] = useState({ 
    title: '', 
    description: '', 
    dueDate: '', 
    course: '',
    grade: '',
    priority: 'medium'
  });
  
  // State for material upload form
  const [newMaterial, setNewMaterial] = useState({ 
    title: '', 
    type: '', 
    course: '' 
  });
  
  // State for active form
  const [activeForm, setActiveForm] = useState(null);
  
  // State for selected course
  const [selectedCourse, setSelectedCourse] = useState(null);
  
  // State for submissions
  const [submissions, setSubmissions] = useState([]);
  
  // State for selected assignment for viewing submissions
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  
  // Load data from localStorage on component mount
  useEffect(() => {
    const savedAssignments = JSON.parse(localStorage.getItem('assignments')) || [];
    setAssignments(savedAssignments);
    
    const savedAnnouncements = JSON.parse(localStorage.getItem('announcements')) || [];
    setAnnouncements(savedAnnouncements);
    
    const savedSubmissions = JSON.parse(localStorage.getItem('submissions')) || [];
    setSubmissions(savedSubmissions);
  }, []);
  
  // Function to handle adding a new announcement
  const handleAddAnnouncement = () => {
    if (newAnnouncement.title.trim() && newAnnouncement.content.trim()) {
      const announcement = {
        id: announcements.length + 1,
        title: newAnnouncement.title,
        description: newAnnouncement.content,
        content: newAnnouncement.content,
        eventFor: newAnnouncement.eventFor,
        grade: newAnnouncement.grade,
        priority: newAnnouncement.priority,
        date: new Date().toISOString().split('T')[0],
        startDate: new Date().toISOString()
      };
      
      const updatedAnnouncements = [...announcements, announcement];
      localStorage.setItem('announcements', JSON.stringify(updatedAnnouncements));
      setAnnouncements(updatedAnnouncements);
      
      setNewAnnouncement({ 
        title: '', 
        content: '', 
        eventFor: 'all',
        grade: '',
        priority: 'medium'
      });
    }
  };
  
  // Function to handle creating a new assignment
  const handleCreateAssignment = () => {
    if (newAssignment.title.trim() && newAssignment.course) {
      const assignment = {
        id: Date.now().toString(),
        title: newAssignment.title,
        subject: newAssignment.course,
        dueDate: newAssignment.dueDate,
        description: newAssignment.description,
        grade: newAssignment.grade,
        priority: newAssignment.priority,
        status: 'Pending',
        createdAt: new Date().toISOString()
      };
      
      const existingAssignments = JSON.parse(localStorage.getItem('assignments')) || [];
      const updatedAssignments = [...existingAssignments, assignment];
      
      localStorage.setItem('assignments', JSON.stringify(updatedAssignments));
      setAssignments(updatedAssignments);
      
      setNewAssignment({ 
        title: '', 
        description: '', 
        dueDate: '', 
        course: '',
        grade: '',
        priority: 'medium'
      });
      setActiveForm(null);
    }
  };
  
  // Function to handle uploading material
  const handleUploadMaterial = () => {
    if (newMaterial.title.trim() && newMaterial.course) {
      alert(`Material "${newMaterial.title}" uploaded for ${newMaterial.course}`);
      setNewMaterial({ title: '', type: '', course: '' });
      setActiveForm(null);
    }
  };
  
  // Function to handle completing a task
  const handleCompleteTask = (taskId) => {
    setTasks(tasks.filter(task => task.id !== taskId));
  };
  
  // Function to handle deleting an assignment
  const handleDeleteAssignment = (assignmentId) => {
    const updatedAssignments = assignments.filter(assignment => assignment.id !== assignmentId);
    localStorage.setItem('assignments', JSON.stringify(updatedAssignments));
    setAssignments(updatedAssignments);
  };
  
  // Function to handle course selection
  const handleSelectCourse = (courseId) => {
    const course = courses.find(c => c.id === courseId);
    setSelectedCourse(course);
    setActiveForm('course-details');
  };
  
  // Function to handle viewing submissions
  const handleViewSubmissions = (assignmentId) => {
    const assignment = assignments.find(a => a.id === assignmentId);
    setSelectedAssignment(assignment);
    setActiveForm('submissions');
  };
  
  // Function to handle grading a submission
  const handleGradeSubmission = (submissionId, grade) => {
    const updatedSubmissions = submissions.map(submission => {
      if (submission.id === submissionId) {
        return { ...submission, grade, status: 'graded' };
      }
      return submission;
    });
    
    localStorage.setItem('submissions', JSON.stringify(updatedSubmissions));
    setSubmissions(updatedSubmissions);
  };
  
  // Function to handle creating a lecture
  const handleCreateLecture = () => {
    alert('Lecture creation functionality would be implemented here');
    setActiveForm(null);
  };
  
  // Function to handle organizing content
  const handleOrganizeContent = () => {
    alert('Content organization functionality would be implemented here');
    setActiveForm(null);
  };
  
  // Function to handle creating a quiz
  const handleCreateQuiz = () => {
    alert('Quiz creation functionality would be implemented here');
    setActiveForm(null);
  };
  
  // Function to handle sending a message
  const handleSendMessage = () => {
    alert('Message sending functionality would be implemented here');
    setActiveForm(null);
  };
  
  // Function to handle viewing class roster
  const handleViewRoster = () => {
    alert('Class roster functionality would be implemented here');
    setActiveForm(null);
  };
  
  // Function to handle tracking student progress
  const handleTrackProgress = () => {
    alert('Student progress tracking functionality would be implemented here');
    setActiveForm(null);
  };
  
  return (
    <div className="dashboard-container">
      <div className="sidebar">
        <TeacherSidebar />
      </div>
      <div className="main-content">
        <h1>Teacher Dashboard</h1>
        
        <div className="two-column">
          <div className="section">
            <h2>Recent Activity</h2>
            <div className="activity-list">
              {activities.map(activity => (
                <div key={activity.id} className="activity-item">
                  <p><strong>{activity.action}</strong></p>
                  <p>{activity.course} - {activity.student}</p>
                  <p>{activity.time}</p>
                </div>
              ))}
            </div>
          </div>
          
          <div className="section">
            <h2>Announcements</h2>
            <div className="announcement-list">
              {announcements.map(announcement => (
                <div key={announcement.id} className="announcement-item">
                  <h3>{announcement.title}</h3>
                  <p className="date">{announcement.date}</p>
                  <p>{announcement.content}</p>
                </div>
              ))}
            </div>
            
            <div className="new-announcement">
              <h3>Create New Announcement</h3>
              <input 
                type="text" 
                placeholder="Announcement Title"
                value={newAnnouncement.title}
                onChange={(e) => setNewAnnouncement({...newAnnouncement, title: e.target.value})}
              />
              <textarea 
                placeholder="Announcement Content"
                rows="3"
                value={newAnnouncement.content}
                onChange={(e) => setNewAnnouncement({...newAnnouncement, content: e.target.value})}
              ></textarea>
              <div className="form-row">
                <select 
                  value={newAnnouncement.eventFor}
                  onChange={(e) => setNewAnnouncement({...newAnnouncement, eventFor: e.target.value})}
                >
                  <option value="all">Everyone</option>
                  <option value="students">Students</option>
                  <option value="faculty">Faculty</option>
                  <option value="parents">Parents</option>
                </select>
                
                {newAnnouncement.eventFor === 'students' && (
                  <select 
                    value={newAnnouncement.grade}
                    onChange={(e) => setNewAnnouncement({...newAnnouncement, grade: e.target.value})}
                  >
                    <option value="">All Grades</option>
                    {[...Array(10)].map((_, i) => (
                      <option key={i+1} value={i+1}>Grade {i+1}</option>
                    ))}
                  </select>
                )}
                
                <select 
                  value={newAnnouncement.priority}
                  onChange={(e) => setNewAnnouncement({...newAnnouncement, priority: e.target.value})}
                >
                  <option value="high">High Priority</option>
                  <option value="medium">Medium Priority</option>
                  <option value="low">Low Priority</option>
                </select>
              </div>
              <button className="primary-button" onClick={handleAddAnnouncement}>Post Announcement</button>
            </div>
          </div>
        </div>
        
        <div className="section">
          <h2>Pending Tasks</h2>
          <div className="task-list">
            {tasks.map(task => (
              <div key={task.id} className={`task-item ${task.priority}`}>
                <div className="task-info">
                  <h3>{task.task}</h3>
                  <p>{task.course}</p>
                  <p>Due: {task.due}</p>
                </div>
                <div className="task-actions">
                  <button className="primary-button" onClick={() => handleCompleteTask(task.id)}>
                    <FaCheck /> Complete
                  </button>
                  <button className="secondary-button">Snooze</button>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        <div className="section">
          <h2>Course Actions</h2>
          <div className="actions-grid">
            <div className="action-category">
              <h3><FaBook /> Content Management</h3>
              <ul>
                <li>
                  <button className="action-button" onClick={() => setActiveForm('upload')}>
                    <FaPaperclip /> Upload Course Material
                  </button>
                </li>
                <li>
                  <button className="action-button" onClick={() => setActiveForm('lecture')}>
                    <FaPlus /> Create Lecture
                  </button>
                </li>
                <li>
                  <button className="action-button" onClick={() => setActiveForm('organize')}>
                    <FaEdit /> Organize Content
                  </button>
                </li>
              </ul>
            </div>
            
            <div className="action-category">
              <h3><FaCalendarCheck /> Assessment</h3>
              <ul>
                <li>
                  <button className="action-button" onClick={() => setActiveForm('assignment')}>
                    <FaPlus /> Create Assignment
                  </button>
                </li>
                <li>
                  <button className="action-button" onClick={() => setActiveForm('quiz')}>
                    <FaPlus /> Create Quiz
                  </button>
                </li>
                <li>
                  <button className="action-button" onClick={() => setActiveForm('submissions')}>
                    <FaBook /> View Submissions
                  </button>
                </li>
              </ul>
            </div>
            
            <div className="action-category">
              <h3><FaUsers /> Student Management</h3>
              <ul>
                <li>
                  <button className="action-button" onClick={() => setActiveForm('roster')}>
                    <FaUserFriends /> View Class Roster
                  </button>
                </li>
                <li>
                  <button className="action-button" onClick={() => setActiveForm('progress')}>
                    <FaChartLine /> Track Student Progress
                  </button>
                </li>
                <li>
                  <button className="action-button" onClick={() => setActiveForm('message')}>
                    <FaEnvelope /> Send Message
                  </button>
                </li>
              </ul>
            </div>
          </div>
          
          {/* Forms for different actions */}
          {activeForm === 'assignment' && (
            <div className="form-container">
              <h3>Create New Assignment</h3>
              <div className="form-group">
                <label>Assignment Title</label>
                <input 
                  type="text" 
                  value={newAssignment.title}
                  onChange={(e) => setNewAssignment({...newAssignment, title: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea 
                  rows="3"
                  value={newAssignment.description}
                  onChange={(e) => setNewAssignment({...newAssignment, description: e.target.value})}
                ></textarea>
              </div>
              <div className="form-group">
                <label>Due Date</label>
                <input 
                  type="date" 
                  value={newAssignment.dueDate}
                  onChange={(e) => setNewAssignment({...newAssignment, dueDate: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label>Grade</label>
                <select 
                  value={newAssignment.grade}
                  onChange={(e) => setNewAssignment({...newAssignment, grade: e.target.value})}
                  required
                >
                  <option value="">Select Grade</option>
                  {[...Array(10)].map((_, i) => (
                    <option key={i+1} value={i+1}>Grade {i+1}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Priority</label>
                <select 
                  value={newAssignment.priority}
                  onChange={(e) => setNewAssignment({...newAssignment, priority: e.target.value})}
                  required
                >
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>
              <div className="form-group">
                <label>Course</label>
                <select 
                  value={newAssignment.course}
                  onChange={(e) => setNewAssignment({...newAssignment, course: e.target.value})}
                  required
                >
                  <option value="">Select a course</option>
                  {courses.map(course => (
                    <option key={course.id} value={course.name}>{course.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-actions">
                <button className="secondary-button" onClick={() => setActiveForm(null)}>Cancel</button>
                <button className="primary-button" onClick={handleCreateAssignment}>Create Assignment</button>
              </div>
            </div>
          )}
          
          {activeForm === 'upload' && (
            <div className="form-container">
              <h3>Upload Course Material</h3>
              <div className="form-group">
                <label>Material Title</label>
                <input 
                  type="text" 
                  value={newMaterial.title}
                  onChange={(e) => setNewMaterial({...newMaterial, title: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label>Material Type</label>
                <select 
                  value={newMaterial.type}
                  onChange={(e) => setNewMaterial({...newMaterial, type: e.target.value})}
                  required
                >
                  <option value="">Select type</option>
                  <option value="document">Document</option>
                  <option value="video">Video</option>
                  <option value="presentation">Presentation</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div className="form-group">
                <label>Course</label>
                <select 
                  value={newMaterial.course}
                  onChange={(e) => setNewMaterial({...newMaterial, course: e.target.value})}
                  required
                >
                  <option value="">Select a course</option>
                  {courses.map(course => (
                    <option key={course.id} value={course.name}>{course.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Upload File</label>
                <input type="file" />
              </div>
              <div className="form-actions">
                <button className="secondary-button" onClick={() => setActiveForm(null)}>Cancel</button>
                <button className="primary-button" onClick={handleUploadMaterial}>Upload Material</button>
              </div>
            </div>
          )}
          
          {activeForm === 'submissions' && (
            <div className="form-container">
              <h3>View Submissions</h3>
              <div className="form-group">
                <label>Select Assignment</label>
                <select 
                  value={selectedAssignment?.id || ''}
                  onChange={(e) => {
                    const assignment = assignments.find(a => a.id === e.target.value);
                    setSelectedAssignment(assignment);
                  }}
                >
                  <option value="">Select an assignment</option>
                  {assignments.map(assignment => (
                    <option key={assignment.id} value={assignment.id}>
                      {assignment.title} - {assignment.subject}
                    </option>
                  ))}
                </select>
              </div>
              
              {selectedAssignment && (
                <div className="submissions-table">
                  <h4>Submissions for: {selectedAssignment.title}</h4>
                  <table>
                    <thead>
                      <tr>
                        <th>Student Name</th>
                        <th>Submission Date</th>
                        <th>Status</th>
                        <th>Grade</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>John Doe</td>
                        <td>2023-05-10</td>
                        <td>Submitted</td>
                        <td>
                          <input 
                            type="text" 
                            placeholder="Grade" 
                            onBlur={(e) => handleGradeSubmission('1', e.target.value)}
                          />
                        </td>
                        <td>
                          <button className="icon-button"><FaEye /></button>
                        </td>
                      </tr>
                      <tr>
                        <td>Jane Smith</td>
                        <td>2023-05-09</td>
                        <td>Submitted</td>
                        <td>
                          <input 
                            type="text" 
                            placeholder="Grade" 
                            onBlur={(e) => handleGradeSubmission('2', e.target.value)}
                          />
                        </td>
                        <td>
                          <button className="icon-button"><FaEye /></button>
                        </td>
                      </tr>
                      <tr>
                        <td>Robert Johnson</td>
                        <td>-</td>
                        <td>Pending</td>
                        <td>-</td>
                        <td>
                          <button className="icon-button"><FaEye /></button>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}
              
              <div className="form-actions">
                <button className="secondary-button" onClick={() => setActiveForm(null)}>Close</button>
              </div>
            </div>
          )}
          
          {activeForm === 'roster' && (
            <div className="form-container">
              <h3>Class Roster</h3>
              <div className="form-group">
                <label>Select Course</label>
                <select>
                  <option value="">Select a course</option>
                  {courses.map(course => (
                    <option key={course.id} value={course.name}>{course.name}</option>
                  ))}
                </select>
              </div>
              <div className="roster-table">
                <table>
                  <thead>
                    <tr>
                      <th>Student ID</th>
                      <th>Student Name</th>
                      <th>Email</th>
                      <th>Enrollment Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>S1001</td>
                      <td>John Doe</td>
                      <td>john@example.com</td>
                      <td>2023-01-15</td>
                      <td>
                        <button className="icon-button"><FaEnvelope /></button>
                        <button className="icon-button"><FaChartLine /></button>
                      </td>
                    </tr>
                    <tr>
                      <td>S1002</td>
                      <td>Jane Smith</td>
                      <td>jane@example.com</td>
                      <td>2023-01-16</td>
                      <td>
                        <button className="icon-button"><FaEnvelope /></button>
                        <button className="icon-button"><FaChartLine /></button>
                      </td>
                    </tr>
                    <tr>
                      <td>S1003</td>
                      <td>Robert Johnson</td>
                      <td>robert@example.com</td>
                      <td>2023-01-17</td>
                      <td>
                        <button className="icon-button"><FaEnvelope /></button>
                        <button className="icon-button"><FaChartLine /></button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="form-actions">
                <button className="secondary-button" onClick={() => setActiveForm(null)}>Close</button>
              </div>
            </div>
          )}
          
          {activeForm === 'message' && (
            <div className="form-container">
              <h3>Send Message</h3>
              <div className="form-group">
                <label>Select Course</label>
                <select>
                  <option value="">Select a course</option>
                  {courses.map(course => (
                    <option key={course.id} value={course.name}>{course.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Select Students</label>
                <select multiple>
                  <option>John Doe</option>
                  <option>Jane Smith</option>
                  <option>Robert Johnson</option>
                </select>
              </div>
              <div className="form-group">
                <label>Subject</label>
                <input type="text" placeholder="Message subject" />
              </div>
              <div className="form-group">
                <label>Message</label>
                <textarea rows="5" placeholder="Type your message here"></textarea>
              </div>
              <div className="form-actions">
                <button className="secondary-button" onClick={() => setActiveForm(null)}>Cancel</button>
                <button className="primary-button" onClick={handleSendMessage}>Send Message</button>
              </div>
            </div>
          )}
          
          {activeForm === 'course-details' && selectedCourse && (
            <div className="form-container">
              <h3>Course Details: {selectedCourse.name}</h3>
              <div className="course-details-grid">
                <div className="detail-card">
                  <h4>Course Information</h4>
                  <p><strong>Students Enrolled:</strong> {selectedCourse.students}</p>
                  <p><strong>Progress:</strong> {selectedCourse.progress}%</p>
                  <p><strong>Last Updated:</strong> {selectedCourse.lastUpdated}</p>
                </div>
                
                <div className="detail-card">
                  <h4>Recent Assignments</h4>
                  {assignments.filter(a => a.subject === selectedCourse.name).length > 0 ? (
                    <ul className="assignment-list">
                      {assignments
                        .filter(a => a.subject === selectedCourse.name)
                        .slice(0, 3)
                        .map(assignment => (
                          <li key={assignment.id} className="assignment-item">
                            <div className="assignment-header">
                              <span className="assignment-title">{assignment.title}</span>
                              <span className="assignment-grade">Grade {assignment.grade}</span>
                            </div>
                            <div className="assignment-details">
                              Due: {new Date(assignment.dueDate).toLocaleDateString()}
                            </div>
                            <div className="assignment-actions">
                              <button 
                                className="icon-button" 
                                onClick={() => handleViewSubmissions(assignment.id)}
                                title="View Submissions"
                              >
                                <FaEye />
                              </button>
                              <button 
                                className="icon-button" 
                                onClick={() => handleDeleteAssignment(assignment.id)}
                                title="Delete Assignment"
                              >
                                <FaTrash />
                              </button>
                            </div>
                          </li>
                        ))
                      }
                    </ul>
                  ) : (
                    <p>No assignments for this course yet.</p>
                  )}
                </div>
                
                <div className="detail-card">
                  <h4>Quick Actions</h4>
                  <div className="quick-actions">
                    <button className="action-button" onClick={() => setActiveForm('assignment')}>
                      <FaPlus /> New Assignment
                    </button>
                    <button className="action-button" onClick={() => setActiveForm('roster')}>
                      <FaUserFriends /> View Roster
                    </button>
                    <button className="action-button" onClick={() => setActiveForm('progress')}>
                      <FaChartLine /> Track Progress
                    </button>
                  </div>
                </div>
              </div>
              <div className="form-actions">
                <button className="secondary-button" onClick={() => setActiveForm(null)}>Close</button>
              </div>
            </div>
          )}
          
          {/* Placeholder forms for other actions */}
          {activeForm === 'lecture' && (
            <div className="form-container">
              <h3>Create Lecture</h3>
              <div className="form-group">
                <label>Lecture Title</label>
                <input type="text" placeholder="Enter lecture title" />
              </div>
              <div className="form-group">
                <label>Course</label>
                <select>
                  <option value="">Select a course</option>
                  {courses.map(course => (
                    <option key={course.id} value={course.name}>{course.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Lecture Content</label>
                <textarea rows="5" placeholder="Enter lecture content"></textarea>
              </div>
              <div className="form-actions">
                <button className="secondary-button" onClick={() => setActiveForm(null)}>Cancel</button>
                <button className="primary-button" onClick={handleCreateLecture}>Create Lecture</button>
              </div>
            </div>
          )}
          
          {activeForm === 'organize' && (
            <div className="form-container">
              <h3>Organize Content</h3>
              <div className="form-group">
                <label>Course</label>
                <select>
                  <option value="">Select a course</option>
                  {courses.map(course => (
                    <option key={course.id} value={course.name}>{course.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Content Organization</label>
                <div className="content-organization">
                  <div className="content-item">
                    <span>Module 1: Introduction</span>
                    <div className="content-actions">
                      <button className="icon-button"><FaEdit /></button>
                      <button className="icon-button"><FaTrash /></button>
                    </div>
                  </div>
                  <div className="content-item">
                    <span>Module 2: Advanced Topics</span>
                    <div className="content-actions">
                      <button className="icon-button"><FaEdit /></button>
                      <button className="icon-button"><FaTrash /></button>
                    </div>
                  </div>
                  <button className="add-content-button">
                    <FaPlus /> Add Module
                  </button>
                </div>
              </div>
              <div className="form-actions">
                <button className="secondary-button" onClick={() => setActiveForm(null)}>Cancel</button>
                <button className="primary-button" onClick={handleOrganizeContent}>Save Organization</button>
              </div>
            </div>
          )}
          
          {activeForm === 'quiz' && (
            <div className="form-container">
              <h3>Create Quiz</h3>
              <div className="form-group">
                <label>Quiz Title</label>
                <input type="text" placeholder="Enter quiz title" />
              </div>
              <div className="form-group">
                <label>Course</label>
                <select>
                  <option value="">Select a course</option>
                  {courses.map(course => (
                    <option key={course.id} value={course.name}>{course.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Grade</label>
                <select>
                  <option value="">Select Grade</option>
                  {[...Array(10)].map((_, i) => (
                    <option key={i+1} value={i+1}>Grade {i+1}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Quiz Questions</label>
                <div className="quiz-questions">
                  <div className="question-item">
                    <span>Question 1: What is the capital of France?</span>
                    <div className="question-actions">
                      <button className="icon-button"><FaEdit /></button>
                      <button className="icon-button"><FaTrash /></button>
                    </div>
                  </div>
                  <button className="add-question-button">
                    <FaPlus /> Add Question
                  </button>
                </div>
              </div>
              <div className="form-actions">
                <button className="secondary-button" onClick={() => setActiveForm(null)}>Cancel</button>
                <button className="primary-button" onClick={handleCreateQuiz}>Create Quiz</button>
              </div>
            </div>
          )}
          
          {activeForm === 'progress' && (
            <div className="form-container">
              <h3>Track Student Progress</h3>
              <div className="form-group">
                <label>Select Course</label>
                <select>
                  <option value="">Select a course</option>
                  {courses.map(course => (
                    <option key={course.id} value={course.name}>{course.name}</option>
                  ))}
                </select>
              </div>
              <div className="progress-table">
                <table>
                  <thead>
                    <tr>
                      <th>Student Name</th>
                      <th>Assignments Completed</th>
                      <th>Quiz Scores</th>
                      <th>Overall Progress</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>John Doe</td>
                      <td>8/10</td>
                      <td>85%</td>
                      <td>82%</td>
                    </tr>
                    <tr>
                      <td>Jane Smith</td>
                      <td>9/10</td>
                      <td>92%</td>
                      <td>90%</td>
                    </tr>
                    <tr>
                      <td>Robert Johnson</td>
                      <td>7/10</td>
                      <td>78%</td>
                      <td>75%</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="form-actions">
                <button className="secondary-button" onClick={() => setActiveForm(null)}>Close</button>
              </div>
            </div>
          )}
          
          {activeForm && !['assignment', 'upload', 'progress', 'submissions', 'roster', 'message', 'course-details', 'lecture', 'organize', 'quiz'].includes(activeForm) && (
            <div className="form-container">
              <h3>{activeForm.charAt(0).toUpperCase() + activeForm.slice(1)}</h3>
              <p>This form is under development. Please check back later.</p>
              <div className="form-actions">
                <button className="secondary-button" onClick={() => setActiveForm(null)}>Close</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TeacherCourses;