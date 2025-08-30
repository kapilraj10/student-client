import React from 'react';
import StudentSidebar from './StudentSidebar';
import './StudentAssignment.css';

const StudentAssignment = () => {
    // Sample assignment data (replace with actual data)
    const assignmentData = [
        {
            title: 'React Project Proposal',
            dueDate: '2024-08-05',
            status: 'Not Submitted',
            description: 'Write a proposal for your final React project.',
        },
        {
            title: 'Component Design',
            dueDate: '2024-08-12',
            status: 'Submitted',
            description: 'Design the components for your project.',
        },
        {
            title: 'State Management Implementation',
            dueDate: '2024-08-19',
            status: 'Submitted',
            description: 'Implement state management using React Context or Redux.',
        },
        {
            title: 'Final Project Submission',
            dueDate: '2024-08-26',
            status: 'Not Submitted',
            description: 'Submit your completed React project.',
        },
         {
            title: 'Midterm Exam',
            dueDate: '2024-07-30',
            status: 'Graded',
            description: 'Midterm Exam',
        },
    ];

    return (
        <div className="flex h-screen bg-gray-100">
            <StudentSidebar />
            <div className="flex-1 p-8 student-assignment-content">
                <h1 className="text-3xl font-bold text-gray-800 mb-6">Your Assignments</h1>
                <div className="bg-white rounded-lg shadow-md p-6 content-area">
                    <h2 className="text-2xl font-semibold text-gray-800 mb-4">Assignments</h2>
                    {assignmentData.length > 0 ? (
                         <div className="assignment-table-container">
                        <table className="min-w-full">
                            <thead>
                                <tr>
                                    <th className="px-4 py-2 border-b text-left">Title</th>
                                    <th className="px-4 py-2 border-b text-left">Due Date</th>
                                    <th className="px-4 py-2 border-b text-left">Status</th>
                                    <th className="px-4 py-2 border-b text-left">Description</th>
                                </tr>
                            </thead>
                            <tbody>
                                {assignmentData.map((assignment, index) => (
                                    <tr key={index}>
                                        <td className="px-4 py-2 border-b font-medium">{assignment.title}</td>
                                        <td className="px-4 py-2 border-b">{assignment.dueDate}</td>
                                        <td className="px-4 py-2 border-b font-medium"
                                            style={{
                                                color:
                                                    assignment.status === 'Submitted'
                                                        ? 'green'
                                                        : assignment.status === 'Graded'
                                                        ? 'blue'
                                                        : 'red',
                                            }}>
                                            {assignment.status}
                                        </td>
                                         <td className="px-4 py-2 border-b">{assignment.description}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        </div>
                    ) : (
                        <p className="text-gray-500">No assignments available.</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default StudentAssignment;
