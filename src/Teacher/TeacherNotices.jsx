import React from 'react';
import TeacherSidebar from './TeacherSidebar'; // Ensure this sidebar exists
import './TeacherNotices.css'; // Import corresponding CSS

const TeacherNotices = () => {
    return (
        <div className="flex h-screen bg-gray-100">
            <TeacherSidebar />
            <div className="flex-1 p-8 teacher-notice-content">
                <h1 className="text-3xl font-bold text-gray-800 mb-6">Notice Board</h1>
                <div className="bg-white rounded-lg shadow-md p-6 notice-area">
                    <p className="text-gray-700 mb-4">
                        Post and manage class or student notices here.
                    </p>

                    <div className="notice-actions">
                        <h2 className="text-2xl font-semibold text-gray-800 mb-4">Notice Tools</h2>
                        <ul>
                            <li className="mb-2">
                                <a href="#" className="text-red-600 hover:underline">Post New Notice</a>
                            </li>
                            <li className="mb-2">
                                <a href="#" className="text-red-600 hover:underline">View All Notices</a>
                            </li>
                            <li className="mb-2">
                                <a href="#" className="text-red-600 hover:underline">Edit/Delete Notices</a>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TeacherNotices;
