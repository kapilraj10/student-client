import React, { useState, useEffect } from 'react';
import { Search, UserPlus, ChevronDown, ChevronUp, Menu, CalendarDays, Trash2, Pencil } from 'lucide-react';
import './TeacherList.css';
import Sidebar from "../Sidebar";
import AddTeacherForm from "./AddTeacherForm";

const TeacherList = () => {
    const [teachers, setTeachers] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
    const [showMobileMenu, setShowMobileMenu] = useState(false);
    const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
    const [calendarOpen, setCalendarOpen] = useState(false);
    const [editingTeacherId, setEditingTeacherId] = useState(null);
    const [editedName, setEditedName] = useState('');
    const [editedSubject, setEditedSubject] = useState('');
    const [editedGrade, setEditedGrade] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const teachersPerPage = 10;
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

    const fetchTeachers = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await fetch('http://localhost:3000/api/v1/teacher');
            if (!response.ok) {
                throw new Error(`Failed to fetch teachers: ${response.status}`);
            }
            const data = await response.json();
            setTeachers(data);
        } catch (err) {
            setError(err.message || 'An error occurred while fetching teachers.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTeachers();
    }, []);

    useEffect(() => {
        if (editingTeacherId) {
            const teacherToEdit = teachers.find(t => t._id === editingTeacherId);
            if (teacherToEdit) {
                setEditedName(teacherToEdit.name);
                setEditedSubject(teacherToEdit.subject);
                setEditedGrade(teacherToEdit.grade);
            }
        } else {
            setEditedName('');
            setEditedSubject('');
            setEditedGrade('');
        }
    }, [editingTeacherId, teachers]);

    const handleAddTeacher = (newTeacher) => {
        setTeachers([...teachers, { ...newTeacher, _id: newTeacher._id }]);
        setIsModalOpen(false);
        fetchTeachers();
    };

    const handleDeleteTeacher = async (idToDelete) => {
        if (window.confirm("Are you sure you want to delete this teacher?")) {
            const updatedTeachers = teachers.filter(teacher => teacher._id !== idToDelete);
            setTeachers(updatedTeachers);

            try {
                const response = await fetch(`http://localhost:5000/api/teachers/${idToDelete}`, {
                    method: 'DELETE',
                });
                if (!response.ok) {
                    throw new Error('Failed to delete teacher');
                }
                fetchTeachers();
            } catch (error) {
                console.error('Error deleting teacher:', error);
                setError("Failed to delete teacher. Please try again.");
            }
        }
    };

    const handleEditTeacher = (teacherId) => {
        setEditingTeacherId(teacherId);
    };

    const handleUpdateTeacher = async (updatedTeacher) => {
        const updatedTeachers = teachers.map(teacher =>
            teacher._id === updatedTeacher._id ? updatedTeacher : teacher
        );
        setTeachers(updatedTeachers);
        setEditingTeacherId(null);

        try {
            const response = await fetch(`http://localhost:5000/api/teachers/${updatedTeacher._id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(updatedTeacher),
            });
            if (!response.ok) {
                throw new Error('Failed to update teacher');
            }
            fetchTeachers();
        } catch (error) {
            console.error("Error updating Teacher", error);
            setError("Failed to update teacher.");
        }
    };

    const handleSort = (key) => {
        let direction = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    const sortedTeachers = [...teachers].sort((a, b) => {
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

    const filteredTeachers = sortedTeachers.filter(teacher =>
        Object.values(teacher).some(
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

    const indexOfLastTeacher = currentPage * teachersPerPage;
    const indexOfFirstTeacher = indexOfLastTeacher - teachersPerPage;
    const currentTeachers = filteredTeachers.slice(indexOfFirstTeacher, indexOfLastTeacher);

    const paginate = (pageNumber) => setCurrentPage(pageNumber);

    const pageNumbers = [];
    for (let i = 1; i <= Math.ceil(filteredTeachers.length / teachersPerPage); i++) {
        pageNumbers.push(i);
    }

    if (loading) {
        return <div>Loading teachers...</div>;
    }

    if (error) {
        return <div>Error: {error}</div>;
    }

    const handleTeacherAdded = () => {
        fetchTeachers();
        setIsModalOpen(false);
    }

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
                    <h2>Teachers List</h2>
                </div>

                <div className="teacher-list-container">
                    <div className="header-section">
                        {!isMobile && <h2>Teachers List</h2>}

                        <div className="controls-section">
                            <div className="search-container">
                                <Search className="search-icon" color="#8d99ae" />
                                <input
                                    type="text"
                                    placeholder="Find teachers..."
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
                                Add Teacher
                            </button>
                        </div>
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
                                        <th>Subject</th>
                                        <th onClick={() => handleSort('grade')}>
                                            Grade {sortConfig.key === 'grade' && <SortIcon column="grade" />}
                                        </th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {currentTeachers.length > 0 ? (
                                        currentTeachers.map((teacher, index) => (
                                            <tr key={teacher._id}>
                                                <td>{indexOfFirstTeacher + index + 1}</td>
                                                <td>
                                                    <div className="teacher-info">
                                                        <div className="teacher-image-placeholder">
                                                            <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-user">
                                                                <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                                                                <circle cx="12" cy="7" r="4" />
                                                            </svg>
                                                        </div>
                                                        <span>{teacher.name}</span>
                                                    </div>
                                                </td>
                                                <td>{teacher.subject}</td>
                                                <td>{teacher.grade}</td>
                                                <td>
                                                    <div className="action-buttons">
                                                        {editingTeacherId === teacher._id ? (
                                                            <>
                                                                <button
                                                                    className="action-btn save-btn"
                                                                    title="Save"
                                                                    onClick={() => handleUpdateTeacher({
                                                                        _id: editingTeacherId,
                                                                        name: editedName,
                                                                        subject: editedSubject,
                                                                        grade: editedGrade,
                                                                    })}
                                                                >
                                                                    Save
                                                                </button>
                                                                <button
                                                                    className="action-btn cancel-btn"
                                                                    title="Cancel"
                                                                    onClick={() => setEditingTeacherId(null)}
                                                                >
                                                                    Cancel
                                                                </button>
                                                            </>
                                                        ) : (
                                                            <button
                                                                className="action-btn edit-btn"
                                                                title="Edit"
                                                                onClick={() => handleEditTeacher(teacher._id)}
                                                            >
                                                                <Pencil size={16} />
                                                            </button>
                                                        )}
                                                        <button
                                                            className="action-btn delete-btn"
                                                            title="Delete"
                                                              onClick={() => handleDeleteTeacher(teacher._id)}
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr className="no-results">
                                            <td colSpan="5">No teachers found matching your search</td>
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
                            Showing {indexOfFirstTeacher + 1} - {Math.min(indexOfLastTeacher, filteredTeachers.length)} of {filteredTeachers.length} teachers
                        </div>
                    </div>
                </div>

                {isModalOpen && (
                    <div className="modal-overlay">
                        <AddTeacherForm
                            onAddTeacher={handleAddTeacher}
                            onClose={() => setIsModalOpen(false)}
                            onTeacherAdded={handleTeacherAdded}
                        />
                    </div>
                )}

                {editingTeacherId && (
                    <div className="modal-overlay">
                        <div className="modal-content edit-teacher-form-modal">
                            <h2>Edit Teacher</h2>
                            <form
                                className="teacher-form"
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    handleUpdateTeacher({
                                        _id: editingTeacherId,
                                        name: editedName,
                                        subject: editedSubject,
                                        grade: editedGrade,
                                    });
                                }}
                            >
                                <div className="form-grid">
                                    <div className="form-group">
                                        <label htmlFor="editName">Name</label>
                                        <input
                                            type="text"
                                            id="editName"
                                            value={editedName}
                                            onChange={(e) => setEditedName(e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label htmlFor="editSubject">Subject</label>
                                        <input
                                            type="text"
                                            id="editSubject"
                                            value={editedSubject}
                                            onChange={(e) => setEditedSubject(e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label htmlFor="editGrade">Grade</label>
                                        <input
                                            type="text"
                                            id="editGrade"
                                            value={editedGrade}
                                            onChange={(e) => setEditedGrade(e.target.value)}
                                            required
                                        />
                                    </div>
                                </div>
                                <div className="form-actions">
                                    <button type="button" className="cancel-btn" onClick={() => setEditingTeacherId(null)}>
                                        Cancel
                                    </button>
                                    <button type="submit" className="submit-btn">
                                        Save
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default TeacherList;

