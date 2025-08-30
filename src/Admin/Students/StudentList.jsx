import React, { useState, useEffect } from 'react';
import { Search, UserPlus, ChevronDown, ChevronUp, Menu, CalendarDays, Trash2, Pencil } from 'lucide-react';
import './StudentList.css';
import Sidebar from "../Sidebar";
import AddStudentForm from "./AddStudentForm";

const StudentList = () => {
    const [students, setStudents] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
    const [showMobileMenu, setShowMobileMenu] = useState(false);
    const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
    const [calendarOpen, setCalendarOpen] = useState(false);
    const [editingStudent, setEditingStudent] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const studentsPerPage = 10;
    const allGrades = ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight'];
    const [currentGrade, setCurrentGrade] = useState(allGrades[0]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        const handleResize = () => {
            setIsMobile(window.innerWidth < 768);
            if (!isMobile) {
                setShowMobileMenu(false);
            }
        };
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, [isMobile]);

    const fetchStudents = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await fetch('http://localhost:3000/api/v1/student');
            if (!response.ok) {
                throw new Error(`Failed to fetch students: ${response.status}`);
            }
            const responseData = await response.json();
            console.log("API Response:", responseData);
            if (responseData && Array.isArray(responseData.data)) {
                setStudents(responseData.data);
                console.log("Students fetched successfully:", responseData.data);
            } else {
                console.error("API returned unexpected data:", responseData);
                setError("Failed to fetch students: Unexpected data structure received.");
                setStudents([]);
            }
        } catch (err) {
            console.error("Fetch error:", err);
            setError(err.message || 'An error occurred while fetching students.');
            setStudents([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStudents();
    }, []);

    const handleAddStudent = (newStudent) => {
        setStudents(prevStudents => [...prevStudents, { ...newStudent, _id: newStudent._id }]);
        setIsModalOpen(false);
        fetchStudents();
    };

    const handleDeleteStudent = async (idToDelete) => {
        console.log("Attempting to delete student with ID:", idToDelete);
        if (window.confirm("Are you sure you want to delete this student?")) {
            try {
                const response = await fetch(`http://localhost:3000/api/v1/student/${idToDelete}`, {
                    method: 'DELETE',
                });
                if (!response.ok) {
                    throw new Error('Failed to delete student');
                }
                console.log("Delete successful, removing student from UI");
                // Remove the student from the UI immediately
                setStudents(prevStudents => prevStudents.filter(student => student._id !== idToDelete));
                // Refresh the list to ensure consistency
                fetchStudents();
            } catch (error) {
                console.error('Error deleting student:', error);
                setError("Failed to delete student. Please try again.");
                // Refresh the list to ensure consistency
                fetchStudents();
            }
        }
    };

    const handleEditStudent = (student) => {
        console.log("Editing student:", student);
        setEditingStudent(student);
    };

    const handleUpdateStudent = async (updatedStudent) => {
        console.log("Updating student:", updatedStudent);
        try {
            const response = await fetch(`http://localhost:3000/api/v1/student/${updatedStudent._id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(updatedStudent),
            });
            if (!response.ok) {
                throw new Error('Failed to update student');
            }
            console.log("Update successful");
            setEditingStudent(null);
            // Refresh the list to show updated data
            fetchStudents();
        } catch (error) {
            console.error("Error updating Student", error);
            setError("Failed to update student.");
            // Refresh the list to ensure consistency
            fetchStudents();
        }
    };

    const handleSort = (key) => {
        let direction = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    const sortedStudents = [...students].sort((a, b) => {
        if (sortConfig.key) {
            if (a[sortConfig.key] < b[sortConfig.key]) {
                return sortConfig.direction === 'asc' ? -1 : 1;
            }
            if (a[sortConfig.key] > b[sortConfig.key]) {
                return sortConfig.direction === 'asc' ? 1 : -1;
            }
        }
        return 0;
    });

    const filteredStudents = sortedStudents.filter(student =>
        Object.values(student).some(
            value => value.toString().toLowerCase().includes(searchQuery.toLowerCase())
        )
    );

    const SortIcon = ({ column }) => (
        <span className="sort-icon">
            {sortConfig.key === column && sortConfig.direction === 'asc' ?
                <ChevronUp size={16} color="#4361ee" /> :
                <ChevronDown size={16} color="#4361ee" />
            }
        </span>
    );

    const gradeFilteredStudents = filteredStudents.filter(student => student.grade === currentGrade);
    const indexOfLastStudent = currentPage * studentsPerPage;
    const indexOfFirstStudent = indexOfLastStudent - studentsPerPage;
    const currentStudents = gradeFilteredStudents.slice(indexOfFirstStudent, indexOfLastStudent);

    const paginate = (pageNumber) => setCurrentPage(pageNumber);
    const pageNumbers = [];
    for (let i = 1; i <= Math.ceil(gradeFilteredStudents.length / studentsPerPage); i++) {
        pageNumbers.push(i);
    }

    if (loading) {
        return <div>Loading students...</div>;
    }

    if (error) {
        return <div>Error: {error}</div>;
    }

    const handleStudentAdded = () => {
        fetchStudents();
        setIsModalOpen(false);
    };

    return (
        <div className="admin-layout">
            <Sidebar
                showMobileMenu={showMobileMenu}
                isMobile={isMobile}
                toggleMobileMenu={setShowMobileMenu}
            />
            <div className={`main-content ${showMobileMenu ? 'menu-open' : ''}`}>
                <div className="mobile-header">
                    <button className="menu-toggle" onClick={() => setShowMobileMenu(!showMobileMenu)}>
                        <Menu size={24} color="#2b2d42" />
                    </button>
                    <h2>Students List</h2>
                </div>
                <div className="student-list-container">
                    <div className="header-section">
                        {!isMobile && <h2>Students List</h2>}
                        <div className="controls-section">
                            <div className="search-container">
                                <Search className="search-icon" color="#8d99ae" />
                                <input
                                    type="text"
                                    placeholder="Find students..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="search-input"
                                />
                            </div>
                            <div className="filter-button">
                                <button
                                    className="filter-btn"
                                    onClick={() => setCalendarOpen(!calendarOpen)}
                                >
                                    <CalendarDays size={16} color="#fff" />
                                    Last 30 days
                                    {calendarOpen ?
                                        <ChevronUp size={12} color="#fff" className="chevron" /> :
                                        <ChevronDown size={12} color="#fff" className="chevron" />
                                    }
                                </button>
                                {calendarOpen && (
                                    <div className="calendar-dropdown">
                                        <input type="date" className="calendar-input" />
                                    </div>
                                )}
                            </div>
                            <button
                                className="add-btn"
                                onClick={() => setIsModalOpen(true)}
                            >
                                <UserPlus size={16} color="#fff" />
                                Add Students
                            </button>
                        </div>
                    </div>
                    <div className="grade-selection">
                        {allGrades.map(grade => (
                            <button
                                key={grade}
                                className={currentGrade === grade ? "active-grade-button" : "grade-button"}
                                onClick={() => {
                                    setCurrentGrade(grade);
                                    setCurrentPage(1);
                                }}
                            >
                                Grade {grade}
                            </button>
                        ))}
                    </div>
                    <div className="table-container">
                        <div className="table-wrapper">
                            <table>
                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th onClick={() => handleSort('name')}>
                                            Name {sortConfig.key === 'name' && <SortIcon column="name" />}
                                        </th>
                                        <th onClick={() => handleSort('grade')}>
                                            Grade {sortConfig.key === 'grade' && <SortIcon column="grade" />}
                                        </th>
                                        <th onClick={() => handleSort('phone')}>
                                            Phone {sortConfig.key === 'phone' && <SortIcon column="phone" />}
                                        </th>
                                        <th>Email</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {currentStudents.length > 0 ? (
                                        currentStudents.map((student, index) => (
                                            <tr key={student._id}>
                                                <td>{indexOfFirstStudent + index + 1}</td>
                                                <td>
                                                    <div className="student-info">
                                                        <span>{student.name}</span>
                                                    </div>
                                                </td>
                                                <td>{student.grade}</td>
                                                <td>{student.phone}</td>
                                                <td>{student.email}</td>
                                                <td>
                                                    <div className="action-buttons">
                                                        <button
                                                            className="action-btn edit-btn"
                                                            title="Edit"
                                                            onClick={() => handleEditStudent(student)}
                                                        >
                                                            <Pencil size={16} />
                                                            Edit
                                                        </button>
                                                        <button
                                                            className="action-btn delete-btn"
                                                            title="Delete"
                                                            onClick={() => handleDeleteStudent(student._id)}
                                                        >
                                                            <Trash2 size={16} />
                                                            Delete
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr className="no-results">
                                            <td colSpan="6">No students found matching your search</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                    <div className="pagination">
                        <div className="pagination-controls">
                            <button
                                className="pagination-arrow"
                                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                                disabled={currentPage === 1}
                            >
                                <ChevronDown size={16} />
                            </button>
                            {pageNumbers.map(number => (
                                <button
                                    key={number}
                                    className={`pagination-number ${currentPage === number ? 'active' : ''}`}
                                    onClick={() => paginate(number)}
                                >
                                    {number}
                                </button>
                            ))}
                            <button
                                className="pagination-arrow"
                                onClick={() => setCurrentPage(Math.min(currentPage + 1, pageNumbers.length))}
                                disabled={currentPage === pageNumbers.length}
                            >
                                <ChevronDown size={16} />
                            </button>
                        </div>
                        <div className="pagination-info">
                            {Array.isArray(gradeFilteredStudents) && (
                                <span>
                                    Showing {indexOfFirstStudent + 1} - {Math.min(indexOfLastStudent, gradeFilteredStudents.length)} of {gradeFilteredStudents.length} students
                                </span>
                            )}
                        </div>
                    </div>
                </div>
                {isModalOpen && (
                    <div className="modal-overlay">
                        <AddStudentForm
                            onAddStudent={handleAddStudent}
                            onClose={() => setIsModalOpen(false)}
                            onStudentAdded={handleStudentAdded}
                        />
                    </div>
                )}
                {editingStudent && (
                    <div className="modal-overlay">
                        <div className="edit-form-container">
                            <h2>Edit Student</h2>
                            <div className="form-group">
                                <label>Name</label>
                                <input 
                                    type="text" 
                                    value={editingStudent.name} 
                                    onChange={(e) => setEditingStudent({...editingStudent, name: e.target.value})}
                                />
                            </div>
                            <div className="form-group">
                                <label>Grade</label>
                                <select 
                                    value={editingStudent.grade} 
                                    onChange={(e) => setEditingStudent({...editingStudent, grade: e.target.value})}
                                >
                                    {allGrades.map(grade => (
                                        <option key={grade} value={grade}>{grade}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Phone</label>
                                <input 
                                    type="text" 
                                    value={editingStudent.phone} 
                                    onChange={(e) => setEditingStudent({...editingStudent, phone: e.target.value})}
                                />
                            </div>
                            <div className="form-group">
                                <label>Email</label>
                                <input 
                                    type="email" 
                                    value={editingStudent.email} 
                                    onChange={(e) => setEditingStudent({...editingStudent, email: e.target.value})}
                                />
                            </div>
                            <div className="form-actions">
                                <button className="save-btn" onClick={() => handleUpdateStudent(editingStudent)}>Save</button>
                                <button className="cancel-btn" onClick={() => setEditingStudent(null)}>Cancel</button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default StudentList;