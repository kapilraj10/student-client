import React from 'react';
import StudentSidebar from './StudentSidebar'; // Corrected import path
import './StudentCourses.css'; // Import CSS for StudentCourse component

const StudentCourses = () => {
    return (
        <div className="flex h-screen bg-gray-100">
            <StudentSidebar />
            <div className="flex-1 p-8 student-courses-content">
                <h1 className="text-3xl font-bold text-gray-800 mb-6">Hello Course</h1>
                {/* Main content area.  Added some padding and margin for better spacing. */}
                <div className="bg-white rounded-lg shadow-md p-6 content-area">
                    <p className="text-gray-700">
                        This is the main content area for the Student Course.  You can
                        add course materials, assignments, and other information here.
                    </p>
                    {/* Example of adding more content: a section for course materials */}
                    <div className="mt-8 course-materials">
                        <h2 className="text-2xl font-semibold text-gray-800 mb-4">Course Materials</h2>
                        <ul>
                            <li className="mb-2">
                                <a href="#" className="text-blue-500 hover:underline">
                                    Lecture 1: Introduction to React
                                </a>
                            </li>
                            <li className="mb-2">
                                <a href="#" className="text-blue-500 hover:underline">
                                    Lecture 2: Components and Props
                                </a>
                            </li>
                            {/* Add more course materials as needed */}
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StudentCourses;
