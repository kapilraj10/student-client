/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from 'react';
import TeacherSidebar from './TeacherSidebar';
import './TeacherRoutine.css'; // Ensure this path is correct
import { FaArrowLeft } from 'react-icons/fa';

const TeacherRoutine = () => {
    const times = ['6:30 AM', '7:30 AM', '8:30 AM', '9:30 AM', '10:30 AM', '11:30 AM', '12:30 PM'];
    const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
    const grades = Array.from({ length: 8 }, (_, i) => (i + 1).toString());

    const [todayDate, setTodayDate] = useState('');
    const [routine, setRoutine] = useState(() => {
        const initialRoutine = {};
        times.forEach(time => {
            initialRoutine[time] = {};
            grades.forEach(grade => {
                initialRoutine[time][grade] = {};
                daysOfWeek.forEach(day => {
                    if (Math.random() > 0.1) {
                        initialRoutine[time][grade][day] = {
                            id: `${time}-${grade}-${day}-${Math.random().toString(36).substr(2, 9)}`,
                            subject: ['Math', 'Science', 'English', 'History', 'Art', 'Music', 'PE', 'Computer Studies', 'Civics', 'Drawing'][Math.floor(Math.random() * 10)],
                            teacher: ['Mr. Smith', 'Ms. Johnson', 'Dr. Brown', 'Mrs. Lee', 'Mr. Davis', 'Ms. White', 'Mr. Green', 'Ms. Clark', 'Mr. Hall', 'Ms. Adams'][Math.floor(Math.random() * 10)],
                            room: `R${Math.floor(Math.random() * 100) + 1}`
                        };
                    }
                });
            });
        });
        return initialRoutine;
    });

    useEffect(() => {
        const date = new Date();
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        setTodayDate(date.toLocaleDateString(undefined, options));
    }, []);

    return (
        <div className="teacher-routine-page">
            <TeacherSidebar />
            <main className="teacher-routine-content">
                <div className="routine-header">
                    <button className="back-button">
                        <FaArrowLeft />
                    </button>
                    <div>
                        <h1>Class Routine Management</h1>
                        <p className="today-date">{todayDate}</p>
                    </div>
                </div>

                <div className="routine-area">
                    <h2 className="routine-area-title">Class Schedule</h2>
                    <div className="scrollable-table">
                        <table className="routine-table">
                            <thead>
                                <tr>
                                    <th className="time-col">Time</th>
                                    {grades.map(grade => (
                                        <th key={grade} className="grade-col">Grade {grade}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {times.map(time => (
                                    <tr key={time}>
                                        <td className="time-col">{time}</td>
                                        {grades.map(grade => (
                                            <td key={grade} className="grade-col">
                                                {daysOfWeek.map(day => {
                                                    const entry = routine[time]?.[grade]?.[day];
                                                    return (
                                                        <div key={day} className="day-entry">
                                                            <div className="day-header">
                                                                <strong>{day}:</strong>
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
                </div>
            </main>
        </div>
    );
};

export default TeacherRoutine;