import React, { useState, useCallback, useEffect } from 'react';
import './AddTeacherForm.css';

const AddTeacherForm = ({ onClose, onTeacherAdded, existingEmails }) => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        grade: '',
        phone: '',
        subject: '',
    });
    const [emailError, setEmailError] = useState('');
    const [formError, setFormError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [localExistingEmails, setLocalExistingEmails] = useState([]);
    
    // Animation states
    const [formVisible, setFormVisible] = useState(false);
    const [buttonHovered, setButtonHovered] = useState(false);
    const [focusedField, setFocusedField] = useState(null);

    useEffect(() => {
        setFormVisible(true);
        if (existingEmails) {
            setLocalExistingEmails([...existingEmails]);
        }
        setEmailError('');
        setFormError('');
    }, [existingEmails]);

    const validateEmail = useCallback((email) => {
        if (!email) return true;
        return /^[\w-]+@([\w-]+\.)+[\w-]{2,4}$/.test(email);
    }, []);

    const handleChange = useCallback((e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        setEmailError('');
        setFormError('');
    }, []);

    const handleFocus = useCallback((e) => {
        setFocusedField(e.target.name);
    }, []);

    const handleBlur = useCallback(() => {
        setFocusedField(null);
    }, []);

    const handleSubmit = useCallback(async (e) => {
        e.preventDefault();
        setFormError('');
        setEmailError('');
        
        if (!formData.name || !formData.password || !formData.grade) {
            setFormError('Please fill in Full Name, Password, and Grade.');
            return;
        }
        
        if (formData.email && !validateEmail(formData.email)) {
            setEmailError('Invalid email address.');
            return;
        }
        
        if (formData.email && localExistingEmails.includes(formData.email)) {
            setEmailError('Email address already exists.');
            return;
        }
        
        setIsSubmitting(true);
        console.log('Form Data being sent:', formData);
        
        try {
            const response = await fetch('http://localhost:3000/api/v1/teacher', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData),
            });
            
            if (!response.ok) {
                const errorData = await response.json();
                console.error('Server responded with error:', errorData);
                throw new Error(errorData.message || errorData.error || `HTTP error! status: ${response.status}`);
            }
            
            const newTeacher = await response.json();
            setLocalExistingEmails(prev => [...prev, newTeacher.email]);
            
            if (onTeacherAdded) {
                onTeacherAdded(newTeacher);
            }
            
            // Close with animation
            setFormVisible(false);
            setTimeout(() => onClose(), 300);
        } catch (error) {
            console.error('Failed to add teacher:', error);
            setFormError(error.message || 'Failed to add teacher.');
        } finally {
            setIsSubmitting(false);
        }
    }, [formData, onClose, onTeacherAdded, validateEmail, localExistingEmails]);

    return (
        <div className={`modal-overlay ${formVisible ? 'fade-in' : 'fade-out'}`}>
            <div className={`modal-content add-teacher-form-modal ${formVisible ? 'slide-up' : ''}`}>
                <div className="form-header">
                    <h2>Add New Teacher</h2>
                    <button 
                        className="close-btn" 
                        onClick={() => {
                            setFormVisible(false);
                            setTimeout(() => onClose(), 300);
                        }}
                        aria-label="Close"
                    >
                        <span></span>
                        <span></span>
                    </button>
                </div>
                
                <form onSubmit={handleSubmit} className="teacher-form">
                    <div className="form-grid">
                        <div className={`form-group ${focusedField === 'name' ? 'focused' : ''}`}>
                            <label htmlFor="name">Full Name</label>
                            <input
                                type="text"
                                id="name"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                onFocus={handleFocus}
                                onBlur={handleBlur}
                                required
                            />
                        </div>
                        
                        <div className={`form-group ${focusedField === 'email' ? 'focused' : ''}`}>
                            <label htmlFor="email">Email</label>
                            <input
                                type="email"
                                id="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                onFocus={handleFocus}
                                onBlur={handleBlur}
                            />
                            {emailError && <p className="error-message">{emailError}</p>}
                        </div>
                        
                        <div className={`form-group ${focusedField === 'password' ? 'focused' : ''}`}>
                            <label htmlFor="password">Password</label>
                            <input
                                type="password"
                                id="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                onFocus={handleFocus}
                                onBlur={handleBlur}
                                required
                            />
                        </div>
                        
                        <div className={`form-group ${focusedField === 'grade' ? 'focused' : ''}`}>
                            <label htmlFor="grade">Grade</label>
                            <input
                                type="text"
                                id="grade"
                                name="grade"
                                value={formData.grade}
                                onChange={handleChange}
                                onFocus={handleFocus}
                                onBlur={handleBlur}
                                required
                            />
                        </div>
                        
                        <div className={`form-group ${focusedField === 'phone' ? 'focused' : ''}`}>
                            <label htmlFor="phone">Phone</label>
                            <input
                                type="tel"
                                id="phone"
                                name="phone"
                                value={formData.phone}
                                onChange={handleChange}
                                onFocus={handleFocus}
                                onBlur={handleBlur}
                            />
                        </div>
                        
                        <div className={`form-group ${focusedField === 'subject' ? 'focused' : ''}`}>
                            <label htmlFor="subject">Subject</label>
                            <input
                                type="text"
                                id="subject"
                                name="subject"
                                value={formData.subject}
                                onChange={handleChange}
                                onFocus={handleFocus}
                                onBlur={handleBlur}
                            />
                        </div>
                    </div>
                    
                    <div className="form-actions">
                        <button 
                            type="button" 
                            className="cancel-btn" 
                            onClick={() => {
                                setFormVisible(false);
                                setTimeout(() => onClose(), 300);
                            }} 
                            disabled={isSubmitting}
                        >
                            Cancel
                        </button>
                        <button 
                            type="submit" 
                            className="submit-btn" 
                            disabled={isSubmitting}
                            onMouseEnter={() => setButtonHovered(true)}
                            onMouseLeave={() => setButtonHovered(false)}
                        >
                            {isSubmitting ? 'Adding...' : 'Add Teacher'}
                            <span className={`btn-ripple ${buttonHovered ? 'animate' : ''}`}></span>
                        </button>
                    </div>
                    
                    {formError && <p className="form-error-message">{formError}</p>}
                </form>
                
                <div className="decoration-circle circle-1"></div>
                <div className="decoration-circle circle-2"></div>
                <div className="decoration-circle circle-3"></div>
            </div>
        </div>
    );
};

export default AddTeacherForm;