import React, { useState, useEffect, useCallback } from 'react';
import './AddStudentForm.css';

const AddStudentForm = ({ onClose, onStudentAdded, existingEmails }) => {
    const [formData, setFormData] = useState({
        rollNumber: '',
        name: '',
        grade: '',
        phone: '',
        email: '',
        password: '', // Password is collected
    });
    const [emailError, setEmailError] = useState('');
    const [formError, setFormError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [localExistingEmails, setLocalExistingEmails] = useState([]);

    useEffect(() => {
        if (existingEmails) {
            setLocalExistingEmails([...existingEmails]);
        }
        setEmailError('');
        setFormError('');
    }, [existingEmails]);

    const handleChange = useCallback((e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        setEmailError('');
        setFormError('');
    }, []);

    const validateEmail = useCallback((email) => {
        if (!email) return true;
        return /^[\w-]+@([\w-]+\.)+[\w-]{2,4}$/.test(email);
    }, []);

    const handleSubmit = useCallback(async (e) => {
        e.preventDefault();
        setFormError('');
        setEmailError('');

        if (!formData.name || !formData.rollNumber || !formData.grade || !formData.password) {
            setFormError('Please fill in Roll Number, Name, Grade, and Password.');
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

        console.log('Frontend: Data before sending:', formData);
        console.log('Frontend: Roll Number:', formData.rollNumber);
        console.log('Frontend: Name:', formData.name);
        console.log('Frontend: Grade:', formData.grade);
        console.log('Frontend: Phone:', formData.phone);
        console.log('Frontend: Email:', formData.email);
        console.log('Frontend: Password:', formData.password);

        try {
            const response = await fetch('http://localhost:3000/api/v1/student/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData),
            });

            if (!response.ok) {
                let errorMessage = `HTTP error! status: ${response.status}`;
                try {
                    const errorData = await response.json();
                    console.log('Frontend: Error Data from Server:', errorData);
                    if (errorData && errorData.details && errorData.details.length > 0) {
                        errorMessage = errorData.details[0].message;
                    } else if (errorData && (errorData.message || errorData.error)) {
                        errorMessage = errorData.message || errorData.error;
                    }
                } catch (parseError) {
                    console.error('Frontend: Failed to parse error response:', parseError);
                }
                throw new Error(errorMessage);
            }

            const newStudent = await response.json();
            setLocalExistingEmails(prev => [...prev, newStudent.email]);
            if (onStudentAdded) {
                onStudentAdded(newStudent);
            }
            onClose();

        } catch (error) {
            console.error('Frontend: Failed to add student:', error);
            setFormError(error.message || 'Failed to add student.');
        } finally {
            setIsSubmitting(false);
        }
    }, [formData, localExistingEmails, onStudentAdded, onClose, validateEmail]);

    return (
        <div className="modal-overlay">
            <div className="modal-content add-student-form-modal">
                <h2>Add New Student</h2>
                <form onSubmit={handleSubmit} className="student-form">
                    <div className="form-grid">
                        <div className="form-group">
                            <label htmlFor="rollNumber">Roll Number</label>
                            <input
                                type="text"
                                id="rollNumber"
                                name="rollNumber"
                                value={formData.rollNumber}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="name">Full Name</label>
                            <input
                                type="text"
                                id="name"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="grade">Grade</label>
                            <input
                                type="text"
                                id="grade"
                                name="grade"
                                value={formData.grade}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="phone">Phone</label>
                            <input
                                type="tel"
                                id="phone"
                                name="phone"
                                value={formData.phone}
                                onChange={handleChange}
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="email">Email</label>
                            <input
                                type="email"
                                id="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                            />
                            {emailError && <p className="error-message">{emailError}</p>}
                        </div>
                        <div className="form-group">
                            <label htmlFor="password">Password</label>
                            <input
                                type="password"
                                id="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </div>
                    <div className="form-actions">
                        <button
                            type="button"
                            className="cancel-btn"
                            onClick={onClose}
                            disabled={isSubmitting}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="submit-btn"
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? 'Adding...' : 'Add Student'}
                        </button>
                    </div>
                    {formError && <p className="form-error-message">{formError}</p>}
                </form>
            </div>
        </div>
    );
};

export default AddStudentForm;