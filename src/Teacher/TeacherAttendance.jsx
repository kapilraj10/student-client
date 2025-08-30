import React, { useState, useEffect, useCallback } from 'react';
import { Search, ChevronDown, ChevronUp, Menu, CalendarDays } from 'lucide-react';
import './TeacherAttendance.css'; // Ensure the path is correct
import TeacherSidebar from './TeacherSidebar'; // Make sure the path is correct

const TeacherAttendance = () => {
    // State to hold the list of all students fetched from the API
    const [students, setStudents] = useState([]);
    // State for the search input query
    const [searchQuery, setSearchQuery] = useState('');
    // State for sorting configuration ({ key: 'columnName', direction: 'asc' | 'desc' })
    const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
    // State to control mobile menu visibility
    const [showMobileMenu, setShowMobileMenu] = useState(false);
    // State to track if the current view is mobile size
    const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
    // State to control the visibility of the date picker calendar
    const [calendarOpen, setCalendarOpen] = useState(false);
    // State for current pagination page number
    const [currentPage, setCurrentPage] = useState(1);
    // Number of students to display per page
    const studentsPerPage = 10;
    // Array of all possible grades
    const allGrades = ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight'];
    // State for the currently selected grade filter
    const [currentGrade, setCurrentGrade] = useState(allGrades[0]);
    // State to indicate if data is currently being loaded
    const [loading, setLoading] = useState(false);
    // State to hold any error that occurs during fetching
    const [error, setError] = useState(null);
    // State for the date selected for marking attendance
    const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().split('T')[0]); // Default to today
    // State to hold the attendance status ('present', 'absent', 'late') for each student for the selected date
    // Key is student._id, Value is their status string
    const [attendanceData, setAttendanceData] = useState({});


    // Function to fetch students from the API
    // Using useCallback to memoize the function and prevent unnecessary re-creations
    const fetchStudents = useCallback(async () => {
        setLoading(true); // Set loading true before fetching
        setError(null); // Clear previous errors
        try {
            // Fetch students from your backend API
            const response = await fetch('http://localhost:3000/api/v1/student');
            if (!response.ok) {
                // Throw an error if the response is not ok (e.g., 404, 500)
                throw new Error(`Failed to fetch students: ${response.status}`);
            }
            const responseData = await response.json();

            // Check if the response data is valid and is an array
            if (responseData && Array.isArray(responseData.data)) {
                setStudents(responseData.data); // Update students state

                // Initialize attendance data for the fetched students for the current date
                // Check localStorage first to see if attendance for this date and these students was already saved
                const localStorageKey = 'allDetailedAttendanceRecords';
                const storedDetailedRecords = localStorage.getItem(localStorageKey);
                let allDetailedAttendanceRecords = storedDetailedRecords ? JSON.parse(storedDetailedRecords) : [];

                const dateEntry = allDetailedAttendanceRecords.find(entry => entry.date === attendanceDate);
                const initialAttendance = {};

                responseData.data.forEach(student => {
                    // Find if a record for this student exists for the current date in loaded data
                    const savedRecord = dateEntry?.records.find(record => record.studentId === student._id);
                    // Use saved status if available, otherwise default to 'absent'
                    initialAttendance[student._id] = savedRecord ? savedRecord.status : 'absent';
                });

                setAttendanceData(initialAttendance); // Set initial attendance data


            } else {
                // Log error if API returns unexpected data structure
                console.error("API returned unexpected data:", responseData);
                setError("Failed to fetch students: Unexpected data structure received.");
                setStudents([]); // Clear students state
                setAttendanceData({}); // Clear attendance data
            }
        } catch (err) {
            // Catch and handle any errors during the fetch process
            console.error("Fetch error:", err);
            setError(err.message || 'An error occurred while fetching students.');
            setStudents([]); // Clear students state on error
            setAttendanceData({}); // Clear attendance data on error
        } finally {
            setLoading(false); // Set loading false after fetch is complete
        }
    }, [attendanceDate]); // Dependency array includes attendanceDate, re-fetch if date changes


    // Effect hook to fetch students when the component mounts or when attendanceDate changes
    useEffect(() => {
        fetchStudents(); // Call the memoized fetch function
    }, [fetchStudents]); // Dependency array includes fetchStudents


    // Effect hook to handle window resize for responsive design
    useEffect(() => {
        const handleResize = () => {
            // Update isMobile state based on window width
            setIsMobile(window.innerWidth < 768);
            // If window is resized to be larger than mobile, hide the mobile menu
            if (!window.matchMedia('(max-width: 767px)').matches) {
                 setShowMobileMenu(false);
            }
        };

        // Add the resize event listener
        window.addEventListener('resize', handleResize);
        // Clean up the event listener when the component unmounts
        return () => window.removeEventListener('resize', handleResize);
    }, []); // Empty dependency array ensures this runs only once on mount/unmount


    // Function to calculate attendance summary for the CURRENTLY DISPLAYED students (used for the UI summary)
    const calculateCurrentAttendanceSummary = (currentDisplayedStudents, data) => {
        let presentCount = 0;
        let absentCount = 0;
        let lateCount = 0;

        if (currentDisplayedStudents && data) {
            currentDisplayedStudents.forEach(student => {
                const studentAttendance = data[student._id];
                if (studentAttendance === 'present') {
                    presentCount++;
                } else if (studentAttendance === 'absent') {
                    absentCount++;
                } else if (studentAttendance === 'late') {
                    lateCount++;
                }
            });
        }
        return { present: presentCount, absent: absentCount, late: lateCount };
    };


    // Handle sorting when clicking on table headers
    const handleSort = (key) => {
        let direction = 'asc';
        // If already sorting by this key, toggle the direction
        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        // Update the sort configuration state
        setSortConfig({ key, direction });
    };

    // --- Filtering and Sorting Logic ---
    // Apply search filter
    const filteredBySearch = students.filter(student =>
        Object.values(student).some( // Check if any value in the student object includes the search query
            value => value && value.toString().toLowerCase().includes(searchQuery.toLowerCase())
        )
    );

    // Apply grade filter to the search-filtered students
    const filteredByGrade = filteredBySearch.filter(student => student.grade === currentGrade);

    // Apply sorting to the search and grade filtered students
    const sortedAndFilteredStudents = [...filteredByGrade].sort((a, b) => {
        // Only apply sorting if a sort key is selected
        if (sortConfig.key) {
            const aValue = a[sortConfig.key];
            const bValue = b[sortConfig.key];

            // Handle cases where values might be missing or not comparable
            if (aValue === undefined || aValue === null) return sortConfig.direction === 'asc' ? 1 : -1;
            if (bValue === undefined || bValue === null) return sortConfig.direction === 'asc' ? -1 : 1;

            if (aValue < bValue) {
                return sortConfig.direction === 'asc' ? -1 : 1; // Ascending: a comes before b
            }
            if (aValue > bValue) {
                return sortConfig.direction === 'asc' ? 1 : -1; // Ascending: b comes before a
            }
        }
        return 0; // No sorting or values are equal
    });
    // --- End Filtering and Sorting Logic ---


    // --- Pagination Logic ---
    // Calculate the index of the last student on the current page
    const indexOfLastStudent = currentPage * studentsPerPage;
    // Calculate the index of the first student on the current page
    const indexOfFirstStudent = indexOfLastStudent - studentsPerPage;
    // Slice the sorted and filtered students array to get students for the current page
    const currentStudents = sortedAndFilteredStudents.slice(indexOfFirstStudent, indexOfLastStudent);

    // Calculate total pages based on the number of students after grade and search filtering
    const totalStudentsAfterFilters = sortedAndFilteredStudents.length;
    const totalPages = Math.ceil(totalStudentsAfterFilters / studentsPerPage);

    // Generate the array of page numbers for the pagination controls
    const pageNumbers = [];
    for (let i = 1; i <= totalPages; i++) {
        pageNumbers.push(i);
    }
    // --- End Pagination Logic ---


    // Calculate the attendance summary for the students currently displayed on the page
    const currentAttendanceSummary = calculateCurrentAttendanceSummary(currentStudents, attendanceData);


    // Handle changing a student's attendance status (radio button click)
    const handleAttendanceChange = (studentId, status) => {
        // Update the attendanceData state for the specific student
        setAttendanceData(prevData => ({
            ...prevData, // Keep existing attendance data
            [studentId]: status // Update status for the clicked student
        }));
    };

    // Handle saving the attendance data for the selected date
    const handleSaveAttendance = () => {
        // Create an array of detailed attendance records for each student for the selected date
        const attendanceRecordsForThisDate = students.map(student => ({
            date: attendanceDate, // The date the teacher selected
            studentId: student._id, // Unique ID of the student
            name: student.name, // Student's name
            grade: student.grade, // Student's grade
            status: attendanceData[student._id] || 'absent', // Student's attendance status (default to absent if undefined)
        }));

        // --- Save Detailed Records to localStorage ---
        // Define the key for storing detailed records in localStorage
        const localStorageKey = 'allDetailedAttendanceRecords';

        // Get any existing detailed records from localStorage
        const storedDetailedRecords = localStorage.getItem(localStorageKey);
        // Parse the existing data. If no data exists, initialize an empty array.
        let allDetailedAttendanceRecords = storedDetailedRecords ? JSON.parse(storedDetailedRecords) : [];

        // The structure in localStorage will be an array where each element represents a day's records:
        // [{ date: 'YYYY-MM-DD', records: [{ studentId: '...', name: '...', status: '...' }, ...] }, ...]

        // Find the index of the entry for the currently selected attendanceDate
        const existingDateEntryIndex = allDetailedAttendanceRecords.findIndex(entry => entry.date === attendanceDate);

        if (existingDateEntryIndex !== -1) {
            // If an entry for this date already exists in localStorage, replace its 'records' array
            // with the new records collected for this date.
            allDetailedAttendanceRecords[existingDateEntryIndex].records = attendanceRecordsForThisDate;
        } else {
            // If no entry exists for this date, add a new object to the array
            // containing the date and the records for this date.
            allDetailedAttendanceRecords.push({
                date: attendanceDate,
                records: attendanceRecordsForThisDate,
            });
        }

        // Save the updated array of daily detailed records back to localStorage
        localStorage.setItem(localStorageKey, JSON.stringify(allDetailedAttendanceRecords));
        // --- End Save Detailed Records to localStorage ---


        // Provide feedback to the user that attendance has been saved
        alert(`Detailed attendance for ${formatDate(attendanceDate)} saved successfully!`);
        console.log("Detailed Attendance Saved for Date:", attendanceDate, attendanceRecordsForThisDate);

        // Optional: You might want to re-fetch students or reset attendanceData
        // after saving if the teacher needs to mark attendance for a different day immediately,
        // though the current implementation loads data on date change.
        // fetchStudents();
    };

    // Display a loading message while data is being fetched
    if (loading) {
        return (
            <div className="admin-layout">
                 <TeacherSidebar showMobileMenu={showMobileMenu} isMobile={isMobile} toggleMobileMenu={setShowMobileMenu} />
                 <div className={`main-content ${showMobileMenu ? 'menu-open' : ''}`}>
                    <div className="attendance-list-container" style={{textAlign: 'center', padding: '20px'}}>
                        Loading students...
                    </div>
                 </div>
            </div>
        );
    }

    // Display an error message if fetching data failed
    if (error) {
         return (
            <div className="admin-layout">
                 <TeacherSidebar showMobileMenu={showMobileMenu} isMobile={isMobile} toggleMobileMenu={setShowMobileMenu} />
                 <div className={`main-content ${showMobileMenu ? 'menu-open' : ''}`}>
                    <div className="attendance-list-container" style={{textAlign: 'center', padding: '20px', color: 'red'}}>
                       Error: {error}
                    </div>
                 </div>
            </div>
        );
    }

    // Helper function to format the date string for display
    const formatDate = (dateString) => {
        if (!dateString) return 'Select Date';
        const options = { year: 'numeric', month: 'long', day: 'numeric' };
         // Add 'T00:00:00' to treat the date as a local date to avoid potential timezone issues
        const date = new Date(dateString + 'T00:00:00');
        return date.toLocaleDateString(undefined, options);
    };

     // Helper component for sort icons (rendered directly in th)
    const SortIcon = ({ column }) => (
        <span className="sort-icon">
            {/* Render up or down arrow based on sort config */}
            {sortConfig.key === column && sortConfig.direction === 'asc' ?
                <ChevronUp size={16} color="#4361ee" /> : // Up arrow for ascending
                <ChevronDown size={16} color="#4361ee" /> // Down arrow for descending
            }
        </span>
    );


    return (
        <div className="admin-layout">
            {/* Teacher Sidebar component */}
            <TeacherSidebar
                showMobileMenu={showMobileMenu}
                isMobile={isMobile}
                toggleMobileMenu={setShowMobileMenu} // Pass the state setter for toggling
            />

            {/* Main content area */}
            {/* Apply 'menu-open' class if mobile menu is active */}
            <div className={`main-content ${showMobileMenu ? 'menu-open' : ''}`}>
                {/* Mobile header with menu toggle button (visible on small screens) */}
                <div className="mobile-header">
                    <button className="menu-toggle" onClick={() => setShowMobileMenu(!showMobileMenu)}>
                        <Menu size={24} color="#2b2d42" />
                    </button>
                    <h2>Teacher Attendance</h2>
                </div>

                {/* Container for the attendance list and controls */}
                <div className="attendance-list-container">
                    {/* Header section containing title, search, and date picker (on larger screens) */}
                    <div className="header-section">
                        {/* Show the title only on non-mobile screens */}
                        {!isMobile && <h2>Teacher Attendance</h2>}

                        {/* Controls section: Search and Date Picker */}
                        <div className="controls-section">
                            {/* Search input container */}
                            <div className="search-container">
                                <Search className="search-icon" color="#8d99ae" /> {/* Search icon */}
                                <input
                                    type="text"
                                    placeholder="Find students..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)} // Update search query state
                                    className="search-input"
                                />
                            </div>

                            {/* Date Picker container */}
                            <div className="date-picker-container">
                                {/* Button to toggle calendar visibility */}
                                <button
                                    className="date-picker-btn"
                                    onClick={() => setCalendarOpen(!calendarOpen)}
                                >
                                    <CalendarDays size={16} color="#fff" /> {/* Calendar icon */}
                                    {formatDate(attendanceDate)} {/* Display the selected date */}
                                    {/* Chevron icon indicating dropdown state */}
                                    {calendarOpen ?
                                        <ChevronUp size={12} color="#fff" className="chevron" /> :
                                        <ChevronDown size={12} color="#fff" className="chevron" />
                                    }
                                </button>

                                {/* The native date input rendered in a dropdown */}
                                {calendarOpen && (
                                    <div className="calendar-dropdown">
                                        <input
                                            type="date"
                                            className="calendar-input"
                                            value={attendanceDate} // Controlled input value
                                            onChange={(e) => {
                                                setAttendanceDate(e.target.value); // Update attendance date state
                                                setCalendarOpen(false); // Close calendar after selection
                                            }}
                                        />
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Grade selection buttons */}
                    <div className="grade-selection">
                        {allGrades.map(grade => (
                            <button
                                key={grade}
                                // Apply 'active-grade-button' class if this grade is currently selected
                                className={currentGrade === grade ? "active-grade-button" : "grade-button"}
                                onClick={() => {
                                    setCurrentGrade(grade); // Update selected grade
                                    setCurrentPage(1); // Reset pagination to the first page
                                }}
                            >
                                Grade {grade}
                            </button>
                        ))}
                    </div>

                    {/* Table container for student list and attendance controls */}
                    <div className="table-container">
                        <div className="table-wrapper">
                            <table>
                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        {/* Table header for Name, with click handler for sorting */}
                                        <th onClick={() => handleSort('name')}>
                                            Name {sortConfig.key === 'name' && <SortIcon column="name" />} {/* Display sort icon if sorting by name */}
                                        </th>
                                        <th>Grade</th>
                                        <th>Attendance for {formatDate(attendanceDate)}</th> {/* Dynamic header based on selected date */}
                                    </tr>
                                </thead>
                                <tbody>
                                    {/* Check if there are students to display on the current page */}
                                    {currentStudents.length > 0 ? (
                                        // Map over the students for the current page to create table rows
                                        currentStudents.map((student, index) => (
                                            // Unique key for each row, using student ID is best practice if available
                                            <tr key={student._id}>
                                                {/* Display student ID (calculated based on page number and index) */}
                                                <td>{indexOfFirstStudent + index + 1}</td>
                                                <td>
                                                    <div className="student-info">
                                                        <span>{student.name}</span> {/* Display student's name */}
                                                    </div>
                                                </td>
                                                <td>{student.grade}</td> {/* Display student's grade */}
                                                <td>
                                                    {/* Container for attendance radio buttons */}
                                                    <div className="attendance-controls">
                                                        {/* 'Present' radio button */}
                                                        <label
                                                            className={`attendance-option ${attendanceData[student._id] === 'present' ? 'active-present' : ''}`}
                                                        >
                                                            <input
                                                                type="radio"
                                                                name={`attendance-${student._id}`} // Unique name for the radio group per student
                                                                value="present"
                                                                checked={attendanceData[student._id] === 'present'} // Check if status is 'present'
                                                                onChange={() => handleAttendanceChange(student._id, 'present')} // Handle status change
                                                            />
                                                            Present
                                                        </label>
                                                        {/* 'Absent' radio button */}
                                                        <label
                                                            className={`attendance-option ${attendanceData[student._id] === 'absent' ? 'active-absent' : ''}`}
                                                        >
                                                            <input
                                                                type="radio"
                                                                name={`attendance-${student._id}`}
                                                                value="absent"
                                                                checked={attendanceData[student._id] === 'absent'} // Check if status is 'absent'
                                                                onChange={() => handleAttendanceChange(student._id, 'absent')} // Handle status change
                                                            />
                                                            Absent
                                                        </label>
                                                        {/* 'Late' radio button */}
                                                        <label
                                                            className={`attendance-option ${attendanceData[student._id] === 'late' ? 'active-late' : ''}`}
                                                        >
                                                            <input
                                                                type="radio"
                                                                name={`attendance-${student._id}`}
                                                                value="late"
                                                                checked={attendanceData[student._id] === 'late'} // Check if status is 'late'
                                                                onChange={() => handleAttendanceChange(student._id, 'late')} // Handle status change
                                                            />
                                                            Late
                                                        </label>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        // Row displayed when no students match filters or are in the current grade
                                        <tr className="no-results">
                                            <td colSpan="4">No students found matching your search or in Grade {currentGrade}</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Button to trigger saving attendance data */}
                    <button
                        className="save-attendance-button"
                        onClick={handleSaveAttendance}
                        disabled={loading || error} // Disable button while loading or if there's an error
                    >
                        {loading ? 'Saving...' : 'Save Attendance'} {/* Button text changes while saving */}
                    </button>

                    {/* Display the real-time attendance summary for the students on the CURRENT page/grade */}
                    <div className="attendance-summary">
                        <p>Present (on this page/grade): {currentAttendanceSummary.present}</p>
                        <p>Absent (on this page/grade): {currentAttendanceSummary.absent}</p>
                        <p>Late (on this page/grade): {currentAttendanceSummary.late}</p>
                         <p>Total Students (on this page/grade): {currentStudents.length}</p> {/* Display total students on page */}
                    </div>

                    {/* Pagination controls */}
                    <div className="pagination">
                        <div className="pagination-controls">
                            {/* Button for previous page */}
                            <button
                                className="pagination-arrow"
                                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))} // Go to previous page, minimum 1
                                disabled={currentPage === 1 || pageNumbers.length <= 1} // Disable if on first page or only one page
                            >
                                {/* Left arrow icon (rotated ChevronDown) */}
                                <ChevronDown size={16} style={{ transform: 'rotate(90deg)' }}/>
                            </button>

                            {/* Buttons for each page number */}
                            {pageNumbers.map(number => (
                                <button
                                    key={number} // Unique key for each page number button
                                    className={`pagination-number ${currentPage === number ? 'active' : ''}`} // Apply 'active' class if current page
                                    // eslint-disable-next-line no-undef
                                    onClick={() => paginate(number)} // Go to the clicked page
                                >
                                    {number} {/* Display page number */}
                                </button>
                            ))}

                            {/* Button for next page */}
                            <button
                                className="pagination-arrow"
                                onClick={() => setCurrentPage(Math.min(currentPage + 1, totalPages))} // Go to next page, maximum totalPages
                                disabled={currentPage === totalPages || pageNumbers.length <= 1} // Disable if on last page or only one page
                            >
                                {/* Right arrow icon (rotated ChevronDown) */}
                                <ChevronDown size={16} style={{ transform: 'rotate(-90deg)' }} />
                            </button>
                        </div>

                        {/* Pagination info text */}
                        <div className="pagination-info">
                            {Array.isArray(sortedAndFilteredStudents) && (
                                <span>
                                    {/* Display range of students shown and total students in the filtered list */}
                                    Showing {totalStudentsAfterFilters > 0 ? indexOfFirstStudent + 1 : 0} - {Math.min(indexOfLastStudent, totalStudentsAfterFilters)} of {totalStudentsAfterFilters} students (Grade {currentGrade})
                                </span>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TeacherAttendance;