import React, { useState, useEffect } from 'react';
import StudentSidebar from './StudentSidebar';
import './StudentRoutine.css';
import { FaArrowLeft } from 'react-icons/fa';

const StudentRoutine = () => {
    const times = ['6:30 AM', '7:30 AM', '8:30 AM', '9:30 AM', '10:30 AM', '11:30 AM', '12:30 PM'];
    const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
    const [todayDate, setTodayDate] = useState('');

    // In a real app, this would come from user authentication/context
    const [studentGrade] = useState('1'); // Default to Grade 1

    // Generate mock data for a specific student's grade, mirroring the structure
    // of Routine.jsx for that specific grade.
    const [routine, setRoutine] = useState({});

    useEffect(() => {
        const date = new Date();
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        setTodayDate(date.toLocaleDateString(undefined, options));

        // Generate routine specific to the student's grade
        const studentSpecificRoutine = {};
        times.forEach(time => {
            studentSpecificRoutine[time] = {};
            daysOfWeek.forEach(day => {
                // Simulate some classes for the student's grade
                if (Math.random() > 0.4) { // Adjust probability as needed
                    studentSpecificRoutine[time][day] = {
                        id: `${time}-${studentGrade}-${day}-${Math.random().toString(36).substr(2, 9)}`,
                        subject: ['Math', 'Science', 'English', 'History', 'Art', 'Music', 'PE'][Math.floor(Math.random() * 7)],
                        teacher: ['Mr. Smith', 'Ms. Johnson', 'Dr. Brown', 'Mrs. Lee', 'Mr. Davis', 'Ms. White', 'Mr. Green'][Math.floor(Math.random() * 7)],
                        room: `R${Math.floor(Math.random() * 100)}`
                    };
                }
            });
        });
        setRoutine(studentSpecificRoutine);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [studentGrade]); // Re-run if studentGrade changes

    return (
        <div className="student-routine-page">
            <div className="student-sidebar-area">
                <StudentSidebar />
            </div>
            <main className="student-routine-content">
                <div className="routine-header">
                    <button className="back-button">
                        <FaArrowLeft />
                    </button>
                    <div>
                        <h1>Your Class Routine - Grade {studentGrade}</h1>
                        <p className="today-date">{todayDate}</p>
                    </div>
                </div>

                <div className="scrollable-table">
                    <table className="routine-table">
                        <thead>
                            <tr>
                                <th>Time</th>
                                {daysOfWeek.map(day => (
                                    <th key={day}>{day}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {times.map(time => (
                                <tr key={time}>
                                    <td>{time}</td>
                                    {daysOfWeek.map(day => {
                                        const entry = routine[time]?.[day]; // Access directly by time and day
                                        return (
                                            <td key={day}>
                                                <div className="day-entry">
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
                                            </td>
                                        );
                                    })}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </main>
        </div>
    );
};

export default StudentRoutine;