import React, { useState, useEffect } from 'react';
import Sidebar from "./Sidebar";
import './Routine.css';
import { RoutineContext } from "../RoutineContext";
import { FaArrowLeft, FaPlus, FaTrash, FaEdit } from 'react-icons/fa';

const Routine = () => {
    const times = ['6:30 AM', '7:30 AM', '8:30 AM', '9:30 AM', '10:30 AM', '11:30 AM', '12:30 PM'];
    const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
    const grades = Array.from({ length: 8 }, (_, i) => (i + 1).toString());
    const [todayDate, setTodayDate] = useState('');

    useEffect(() => {
        const date = new Date();
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        setTodayDate(date.toLocaleDateString(undefined, options));
    }, []);

    // Initialize with some mock data
    const [routine, setRoutine] = useState(() => {
        const initialRoutine = {};
        times.forEach(time => {
            initialRoutine[time] = {};
            grades.forEach(grade => {
                initialRoutine[time][grade] = {};
                daysOfWeek.forEach(day => {
                    if (Math.random() > 0.7) {
                        initialRoutine[time][grade][day] = {
                            id: `${time}-${grade}-${day}-${Math.random().toString(36).substr(2, 9)}`,
                            subject: ['Math', 'Science', 'English', 'History'][Math.floor(Math.random() * 4)],
                            teacher: ['Mr. Smith', 'Ms. Johnson', 'Dr. Brown', 'Mrs. Lee'][Math.floor(Math.random() * 4)],
                            room: `R${Math.floor(Math.random() * 100)}`
                        };
                    }
                });
            });
        });
        return initialRoutine;
    });

    const [isEditing, setIsEditing] = useState(false);
    const [currentEntryId, setCurrentEntryId] = useState(null);
    
    const [formData, setFormData] = useState({
        day: daysOfWeek[0],
        time: times[0],
        grade: grades[0],
        subject: '',
        teacher: '',
        room: ''
    });

    const showAlert = (message) => {
        alert(message);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        
        const { time, grade, day, subject, teacher, room } = formData;
        const id = isEditing ? currentEntryId : `${time}-${grade}-${day}-${Date.now()}`;

        setRoutine(prevRoutine => {
            const updatedRoutine = { ...prevRoutine };
            
            if (!updatedRoutine[time]) updatedRoutine[time] = {};
            if (!updatedRoutine[time][grade]) updatedRoutine[time][grade] = {};

            updatedRoutine[time][grade][day] = {
                id,
                subject,
                teacher,
                room
            };

            return updatedRoutine;
        });

        resetForm();
        showAlert(`Entry ${isEditing ? 'updated' : 'added'} successfully!`);
    };

    const handleEdit = (time, grade, day) => {
        const entry = routine[time] && routine[time][grade] && routine[time][grade][day];
        if (!entry) return;
        
        setFormData({
            day,
            time,
            grade,
            subject: entry.subject,
            teacher: entry.teacher,
            room: entry.room
        });
        
        setCurrentEntryId(entry.id);
        setIsEditing(true);
    };

    const handleDelete = (time, grade, day) => {
        if (!routine[time] || !routine[time][grade] || !routine[time][grade][day]) return;
        
        if (window.confirm('Are you sure you want to delete this entry?')) {
            setRoutine(prevRoutine => {
                const updatedRoutine = { ...prevRoutine };
                delete updatedRoutine[time][grade][day];
                
                // Clean up empty objects
                if (Object.keys(updatedRoutine[time][grade]).length === 0) {
                    delete updatedRoutine[time][grade];
                }
                if (Object.keys(updatedRoutine[time]).length === 0) {
                    delete updatedRoutine[time];
                }
                
                return updatedRoutine;
            });
            
            showAlert('Entry deleted successfully!');
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const resetForm = () => {
        setFormData({
            day: daysOfWeek[0],
            time: times[0],
            grade: grades[0],
            subject: '',
            teacher: '',
            room: ''
        });
        setIsEditing(false);
        setCurrentEntryId(null);
    };

    return (
        <div className="routine-page">
            <div className="sidebar-area">
                <Sidebar />
            </div>
            <main className="routine-content">
                <div className="routine-header">
                    <button className="back-button">
                        <FaArrowLeft />
                    </button>
                    <div>
                        <h1>Teacher Routine Management</h1>
                        <p className="today-date">{todayDate}</p>
                    </div>
                </div>

                <form className="add-form" onSubmit={handleSubmit}>
                    <select
                        name="day"
                        value={formData.day}
                        onChange={handleInputChange}
                    >
                        {daysOfWeek.map(day => (
                            <option key={day} value={day}>{day}</option>
                        ))}
                    </select>
                    
                    <select
                        name="time"
                        value={formData.time}
                        onChange={handleInputChange}
                    >
                        {times.map(time => (
                            <option key={time} value={time}>{time}</option>
                        ))}
                    </select>
                    
                    <select
                        name="grade"
                        value={formData.grade}
                        onChange={handleInputChange}
                    >
                        {grades.map(grade => (
                            <option key={grade} value={grade}>Grade {grade}</option>
                        ))}
                    </select>
                    
                    <input
                        type="text"
                        name="subject"
                        placeholder="Subject"
                        value={formData.subject}
                        onChange={handleInputChange}
                        required
                    />
                    
                    <input
                        type="text"
                        name="teacher"
                        placeholder="Teacher"
                        value={formData.teacher}
                        onChange={handleInputChange}
                        required
                    />
                    
                    <input
                        type="text"
                        name="room"
                        placeholder="Room"
                        value={formData.room}
                        onChange={handleInputChange}
                    />
                    
                    <div className="form-actions">
                        <button 
                            type="submit" 
                            className={isEditing ? 'update-button' : 'add-button'}
                        >
                            {isEditing ? <FaEdit /> : <FaPlus />}
                            {isEditing ? 'Update' : 'Add'} Entry
                        </button>
                        
                        {isEditing && (
                            <button 
                                type="button" 
                                onClick={resetForm}
                                className="cancel-button"
                            >
                                Cancel
                            </button>
                        )}
                    </div>
                </form>

                <div className="scrollable-table">
                    <table className="routine-table">
                        <thead>
                            <tr>
                                <th>Time</th>
                                {grades.map(grade => (
                                    <th key={grade}>Grade {grade}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {times.map(time => (
                                <tr key={time}>
                                    <td>{time}</td>
                                    {grades.map(grade => (
                                        <td key={grade}>
                                            {daysOfWeek.map(day => {
                                                const entry = routine[time]?.[grade]?.[day];
                                                return (
                                                    <div key={day} className="day-entry">
                                                        <div className="day-header">
                                                            <strong>{day}:</strong>
                                                            {entry && (
                                                                <div className="entry-actions">
                                                                    <button 
                                                                        onClick={(e) => {
                                                                            e.stopPropagation();
                                                                            handleEdit(time, grade, day);
                                                                        }}
                                                                        className="edit-button"
                                                                    >
                                                                        <FaEdit />
                                                                    </button>
                                                                    <button 
                                                                        onClick={(e) => {
                                                                            e.stopPropagation();
                                                                            handleDelete(time, grade, day);
                                                                        }}
                                                                        className="delete-button"
                                                                    >
                                                                        <FaTrash />
                                                                    </button>
                                                                </div>
                                                            )}
                                                        </div>
                                                        {entry ? (
                                                            <>
                                                                <div className="subject">{entry.subject}</div>
                                                                <div className="teacher">
                                                                    {entry.teacher} {entry.room && `(${entry.room})`}
                                                                </div>
                                                            </>
                                                        ) : (
                                                            <div className="empty">No class</div>
                                                        )}
                                                    </div>
                                                );
                                            })}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </main>
        </div>
    );
};

export default Routine;