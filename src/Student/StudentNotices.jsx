import React from 'react';
import StudentSidebar from './StudentSidebar';
import './StudentNotices.css';

const StudentNotice = () => {
    // Sample notice data (replace with actual data)
    const noticeData = [
        {
            title: 'Welcome to the New Semester',
            date: '2024-07-29',
            content: 'The new semester begins on August 5th.  Please check your course schedules.',
        },
        {
            title: 'Independence Day Holiday',
            date: '2024-08-15',
            content: 'There will be no classes on August 15th due to the Independence Day holiday.',
        },
        {
            title: 'Midterm Exam Schedule',
            date: '2024-08-20',
            content: 'The midterm exams will be held from August 26th to August 30th.  The detailed schedule will be posted soon.',
        },
        {
            title: 'Library Closure',
            date: '2024-09-01',
            content: 'The library will be closed on September 3rd for maintenance.',
        },
    ];

    return (
        <div className="flex h-screen bg-gray-100">
            <StudentSidebar />
            <div className="flex-1 p-8 student-notice-content">
                <h1 className="text-3xl font-bold text-gray-800 mb-6">Student Notices</h1>
                <div className="bg-white rounded-lg shadow-md p-6 content-area">
                    <h2 className="text-2xl font-semibold text-gray-800 mb-4">Notices</h2>
                    {noticeData.length > 0 ? (
                        <div className="notice-list-container">
                        {noticeData.map((notice, index) => (
                            <div key={index} className="notice-item">
                                <h3 className="text-xl font-semibold text-gray-800 mb-2">{notice.title}</h3>
                                <p className="text-sm text-gray-500 mb-1">Date: {notice.date}</p>
                                <p className="text-gray-700">{notice.content}</p>
                            </div>
                        ))}
                        </div>
                    ) : (
                        <p className="text-gray-500">No notices available.</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default StudentNotice;
