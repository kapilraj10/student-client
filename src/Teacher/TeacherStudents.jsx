import React from 'react';
import TeacherSidebar from './TeacherSidebar'; // Ensure this component exists
import './TeacherStudents.css'; // Import CSS

const TeacherStudents = () => {
    return (
        <div className="flex h-screen bg-gray-100">
            <TeacherSidebar />
            <div className="flex-1 p-8 teacher-student-content">
                <h1 className="text-3xl font-bold text-gray-800 mb-6">Student Management</h1>
                <div className="bg-white rounded-lg shadow-md p-6 student-area">
                    <p className="text-gray-700 mb-4">
                        Here you can view, search, and manage student records.
                    </p>

                    <div className="student-actions">
                        <h2 className="text-2xl font-semibold text-gray-800 mb-4">Student Actions</h2>
                        <ul>
                            <li className="mb-2">
                                <a href="#" className="text-teal-600 hover:underline">View Student List</a>
                            </li>
                            <li className="mb-2">
                                <a href="#" className="text-teal-600 hover:underline">Add New Student</a>
                            </li>
                            <li className="mb-2">
                                <a href="#" className="text-teal-600 hover:underline">Edit Student Information</a>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TeacherStudents;
