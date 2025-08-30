import React, { useState } from 'react';
import './Notice.css';
import Sidebar from "./Sidebar";
import { useNavigate } from 'react-router-dom';
import { FaArrowLeft, FaCalendarAlt, FaUsers, FaBook, FaEdit, FaPaperPlane } from 'react-icons/fa';

const Notice = () => {
  const navigate = useNavigate();
  
  const getTodayDate = () => {
    const today = new Date();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    const year = today.getFullYear();
    return `${month}/${day}/${year}`;
  };
  
  const [eventTitle, setEventTitle] = useState('');
  const [eventFor, setEventFor] = useState('');
  const [grade, setGrade] = useState('');
  const [startDate] = useState(getTodayDate());
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [error, setError] = useState('');
  const [priority, setPriority] = useState('normal');
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');
    
    try {
      const newNotice = {
        id: Date.now(),
        title: eventTitle,
        eventFor: eventFor,
        grade: grade,
        startDate: startDate,
        description: description,
        priority: priority,
        createdAt: new Date().toISOString()
      };
      
      const existingNotices = JSON.parse(localStorage.getItem('notices') || '[]');
      const updatedNotices = [newNotice, ...existingNotices];
      localStorage.setItem('notices', JSON.stringify(updatedNotices));
      
      setSubmitSuccess(true);
      setTimeout(() => navigate('/admin/dashboard'), 2000);
    } catch (error) {
      console.error('Error creating event:', error);
      setError('Failed to save notice. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };
  
  return (
    <div className="notice-page">
      <aside className="sidebar-area">
        <Sidebar />
      </aside>
      <main className="notice-content">
        <div className="form-scroll-wrapper">
          <div className="centered-form-container">
            <div className="notice-header">
              <button className="back-button" onClick={() => navigate(-1)}>
                <FaArrowLeft />
              </button>
              <h1>Create New Notice</h1>
            </div>
            
            {submitSuccess ? (
              <div className="success-container">
                <div className="success-animation">
                  <div className="success-circle">
                    <div className="success-checkmark">✓</div>
                  </div>
                </div>
                <h2>Notice Created Successfully!</h2>
                <p>Redirecting to dashboard...</p>
              </div>
            ) : (
              <div className="notice-card">
                <div className="card-header">
                  <div className="card-icon">
                    <FaEdit />
                  </div>
                  <div>
                    <h2>Notice Details</h2>
                    <p className="form-subtitle">Fill in the information below</p>
                  </div>
                </div>
                
                {error && <div className="error-message">{error}</div>}
                
                <form className="notice-form" onSubmit={handleSubmit}>
                  <div className="form-group">
                    <label>
                      <FaCalendarAlt className="input-icon" /> Notice Title
                    </label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Enter notice title"
                      value={eventTitle}
                      onChange={(e) => setEventTitle(e.target.value)}
                      required
                    />
                  </div>
                  
                  <div className="form-row">
                    <div className="form-group">
                      <label>
                        <FaUsers className="input-icon" /> Notice For
                      </label>
                      <select
                        className="form-input"
                        value={eventFor}
                        onChange={(e) => setEventFor(e.target.value)}
                        required
                      >
                        <option value="">Select option</option>
                        <option value="all">For All</option>
                        <option value="faculty">Faculty Only</option>
                        <option value="students">Students Only</option>
                      </select>
                    </div>
                    
                    <div className="form-group">
                      <label>
                        <FaBook className="input-icon" /> Grade
                      </label>
                      <select
                        className="form-input"
                        value={grade}
                        onChange={(e) => setGrade(e.target.value)}
                        disabled={eventFor !== 'students'}
                      >
                        <option value="">Select grade</option>
                        {[1,2,3,4,5,6,7,8].map(num => (
                          <option key={num} value={num.toString()}>
                            Grade {num}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  
                  <div className="form-row">
                    <div className="form-group">
                      <label>
                        <FaCalendarAlt className="input-icon" /> Date
                      </label>
                      <input type="text" className="form-input" value={startDate} readOnly />
                    </div>
                    
                    <div className="form-group">
                      <label>
                        <FaPaperPlane className="input-icon" /> Priority
                      </label>
                      <select
                        className="form-input"
                        value={priority}
                        onChange={(e) => setPriority(e.target.value)}
                      >
                        <option value="normal">Normal</option>
                        <option value="high">High</option>
                        <option value="urgent">Urgent</option>
                      </select>
                    </div>
                  </div>
                  
                  <div className="form-group">
                    <label>
                      <FaEdit className="input-icon" /> Description
                    </label>
                    <textarea
                      className="form-input textarea"
                      placeholder="Write notice details"
                      rows="5"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      required
                    ></textarea>
                  </div>
                  
                  <button type="submit" className="create-button" disabled={isSubmitting}>
                    {isSubmitting ? (
                      <>
                        <span className="spinner"></span>
                        Creating...
                      </>
                    ) : 'Publish Notice'}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Notice;