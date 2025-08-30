import React, { useState, useEffect, useRef } from "react";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import {
  FaBell,
  FaChevronDown,
  FaBars,
  FaCalendarAlt,
  FaUserGraduate,
  FaUserCheck,
  FaUserTimes,
  FaClock,
  FaChartLine,
  FaChartPie,
  FaUsers,
  FaExclamationTriangle,
  FaCheckCircle,
  FaInfoCircle,
  FaStar,
  FaFire,
} from "react-icons/fa";
import {
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie,
  Legend,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import Sidebar from "./Sidebar";
import "./Dashboard.css";

const Dashboard = () => {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showCalendar, setShowCalendar] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [loggedInUserName] = useState("Admin User");
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [notices, setNotices] = useState([]);

  // Attendance states
  const [totalStudents, setTotalStudents] = useState(0);
  const [presentCount, setPresentCount] = useState(0);
  const [absentCount, setAbsentCount] = useState(0);
  const [lateCount, setLateCount] = useState(0);
  const [chartData, setChartData] = useState([]);
  const [weeklyData, setWeeklyData] = useState([]);

  const lastTodayRef = useRef(new Date().toISOString().split("T")[0]);

  // Greeting
  const getGreeting = () => {
    const hour = currentTime.getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 18) return "Good Afternoon";
    return "Good Evening";
  };

  // Load today's attendance
  const loadTodayAttendance = () => {
    const today = new Date().toISOString().split("T")[0];
    const storedData = localStorage.getItem("allDetailedAttendanceRecords");

    if (storedData) {
      try {
        const allRecords = JSON.parse(storedData);
        const todayRecord = allRecords.find((record) => record.date === today);

        if (todayRecord && todayRecord.records) {
          const records = todayRecord.records;
          const present = records.filter((r) => r.status === "present").length;
          const absent = records.filter((r) => r.status === "absent").length;
          const late = records.filter((r) => r.status === "late").length;

          setTotalStudents(records.length);
          setPresentCount(present);
          setAbsentCount(absent);
          setLateCount(late);

          setChartData([
            { name: "Present", value: present, fill: "#4CAF50" },
            { name: "Absent", value: absent, fill: "#F44336" },
            { name: "Late", value: late, fill: "#FF9800" },
          ]);
        } else {
          setTotalStudents(0);
          setPresentCount(0);
          setAbsentCount(0);
          setLateCount(0);
          setChartData([]);
        }
      } catch (e) {
        console.error("Error parsing attendance data:", e);
        setTotalStudents(0);
        setPresentCount(0);
        setAbsentCount(0);
        setLateCount(0);
        setChartData([]);
      }
    } else {
      setTotalStudents(0);
      setPresentCount(0);
      setAbsentCount(0);
      setLateCount(0);
      setChartData([]);
    }
  };

  // Load weekly attendance (last 7 days)
  const loadWeeklyAttendance = () => {
    const storedData = localStorage.getItem("allDetailedAttendanceRecords");
    if (!storedData) return;

    try {
      const allRecords = JSON.parse(storedData);
      const weekly = [];

      for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split("T")[0];

        const dayRecord = allRecords.find((record) => record.date === dateStr);
        if (dayRecord && dayRecord.records) {
          const records = dayRecord.records;
          weekly.push({
            name: date.toLocaleDateString("en-US", { weekday: "short" }),
            date: dateStr,
            present: records.filter((r) => r.status === "present").length,
            absent: records.filter((r) => r.status === "absent").length,
            late: records.filter((r) => r.status === "late").length,
            total: records.length,
          });
        } else {
          weekly.push({
            name: date.toLocaleDateString("en-US", { weekday: "short" }),
            date: dateStr,
            present: 0,
            absent: 0,
            late: 0,
            total: 0,
          });
        }
      }

      setWeeklyData(weekly);
    } catch (e) {
      console.error("Error parsing weekly attendance data:", e);
    }
  };

  // Load notices
  const loadNotices = () => {
    try {
      const storedNotices = JSON.parse(localStorage.getItem("notices") || "[]");
      setNotices(storedNotices);
    } catch (error) {
      console.error("Error loading notices:", error);
      setNotices([]);
    }
  };

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);

    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
      if (window.innerWidth >= 768) setShowMobileMenu(false);
    };
    window.addEventListener("resize", handleResize);

    // Initial loads
    loadTodayAttendance();
    loadWeeklyAttendance();
    loadNotices();

    // Storage event
    const handleStorageChange = (e) => {
      if (e.key === "allDetailedAttendanceRecords") {
        loadTodayAttendance();
        loadWeeklyAttendance();
      }
      if (e.key === "notices") {
        loadNotices();
      }
    };
    window.addEventListener("storage", handleStorageChange);

    // Date change check
    const interval = setInterval(() => {
      const today = new Date().toISOString().split("T")[0];
      if (lastTodayRef.current !== today) {
        lastTodayRef.current = today;
        loadTodayAttendance();
        loadWeeklyAttendance();
      }
    }, 60000);

    return () => {
      clearInterval(timer);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("storage", handleStorageChange);
      clearInterval(interval);
    };
  }, []);

  const toggleCalendar = () => setShowCalendar((s) => !s);
  const toggleMobileMenu = () => setShowMobileMenu((s) => !s);
  const toggleNotifications = () => {
    setShowNotifications((s) => !s);
    if (showUserMenu) setShowUserMenu(false);
  };
  const toggleUserMenu = () => {
    setShowUserMenu((s) => !s);
    if (showNotifications) setShowNotifications(false);
  };
  const handleDateChange = (date) => {
    setSelectedDate(date);
    setShowCalendar(false);
  };
  const formatTime = (date) =>
    date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  const holidays = [
    new Date(2025, 4, 1),
    new Date(2025, 4, 29),
    new Date(2025, 5, 14),
    new Date(2025, 7, 15),
  ];
  const isHoliday = (date) =>
    holidays.some(
      (holiday) =>
        holiday.getDate() === date.getDate() &&
        holiday.getMonth() === date.getMonth() &&
        holiday.getFullYear() === date.getFullYear()
    );
  const tileContent = ({ date, view }) => {
    if (view === "month" && isHoliday(date)) {
      return <div className="holiday-date">{date.getDate()}</div>;
    }
    return null;
  };

  // Percentages
  const presentPercentage = totalStudents
    ? Math.round((presentCount / totalStudents) * 100)
    : 0;
  const absentPercentage = totalStudents
    ? Math.round((absentCount / totalStudents) * 100)
    : 0;
  const latePercentage = totalStudents
    ? Math.round((lateCount / totalStudents) * 100)
    : 0;

  // Next holiday
  const getNextHoliday = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const futureHolidays = holidays
      .map((d) => new Date(d))
      .filter((d) => d >= today)
      .sort((a, b) => a - b);

    return futureHolidays.length > 0 ? futureHolidays[0] : null;
  };
  const nextHoliday = getNextHoliday();

  // Priority icon
  const getPriorityIcon = (priority) => {
    switch (priority) {
      case "urgent":
        return <FaFire className="priority-urgent" />;
      case "high":
        return <FaStar className="priority-high" />;
      default:
        return <FaInfoCircle className="priority-normal" />;
    }
  };

  // Date label with ordinal (nice touch)
  const ordinal = (n) => {
    const s = ["th", "st", "nd", "rd"];
    const v = n % 100;
    return s[(v - 20) % 10] || s[v] || s[0];
  };

  return (
    <div className="dashboard-wrapper">
      {isMobile && (
        <div className="mobile-menu-button" onClick={toggleMobileMenu}>
          <FaBars />
        </div>
      )}

      <Sidebar
        showMobileMenu={showMobileMenu}
        isMobile={isMobile}
        toggleMobileMenu={toggleMobileMenu}
      />

      <div className={`main-content ${!isMobile ? "desktop-view" : ""}`}>
        {/* Header */}
        <div className="dashboard-header">
          <div>
            <h2 className="welcome-message">
              {getGreeting()}, {loggedInUserName.split(" ")[0]}!
            </h2>
            <p className="dashboard-subtitle">
              Here's what's happening with your school today
            </p>
          </div>

          <div className="right-header">
            {/* Calendar */}
            <div className="calendar-container">
              <div className="custom-calendar-display" onClick={toggleCalendar}>
                <FaCalendarAlt className="calendar-icon" />
                <span className="calendar-text">
                  {`${selectedDate.toLocaleDateString("en-US", {
                    month: "long",
                    year: "numeric",
                  })} ${selectedDate.getDate()}${ordinal(
                    selectedDate.getDate()
                  )}`}
                </span>
                <FaChevronDown className="calendar-chevron" />
              </div>
              {showCalendar && (
                <div className="calendar-dropdown">
                  <Calendar
                    onChange={handleDateChange}
                    value={selectedDate}
                    tileContent={tileContent}
                    tileClassName={({ date, view }) =>
                      view === "month" && isHoliday(date) ? "holiday" : null
                    }
                  />
                </div>
              )}
            </div>

            {/* Notifications */}
            <div className="bell-wrapper" onClick={toggleNotifications}>
              <FaBell />
              <span className="notification-dot"></span>
              {showNotifications && (
                <div className="notification-dropdown">
                  <div className="notification-header">
                    <h4>Notifications</h4>
                  </div>
                  {notices.length > 0 ? (
                    notices.map((notice) => (
                      <div key={notice.id} className="notification-item">
                        <div className="notification-title-container">
                          {getPriorityIcon(notice.priority)}
                          <p className="notification-title">{notice.title}</p>
                        </div>
                        <small className="notification-text">
                          {notice.description.substring(0, 50)}...
                        </small>
                        <small className="notification-date">
                          {new Date(notice.createdAt).toLocaleDateString()}
                        </small>
                      </div>
                    ))
                  ) : (
                    <div className="notification-item">
                      <p className="notification-title">No new notifications</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* User */}
            <div className="avatar-wrapper" onClick={toggleUserMenu}>
              <div className="avatar">
                {loggedInUserName.charAt(0).toUpperCase()}
              </div>
              {showUserMenu && (
                <div className="user-dropdown">
                  <div className="user-info">
                    <div className="user-avatar">
                      {loggedInUserName.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="user-name">{loggedInUserName}</p>
                      <p className="user-role">Admin</p>
                    </div>
                  </div>
                  <div className="dropdown-divider"></div>
                  <a href="/admin/profile" className="dropdown-item">
                    Profile
                  </a>
                  <a href="/admin/settings" className="dropdown-item">
                    Settings
                  </a>
                  <div className="dropdown-divider"></div>
                  <a href="/logout" className="dropdown-item">
                    Logout
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Metrics */}
        <div className="metrics-container">
          <div className="metric-box">
            <div className="metric-icon">
              <FaUsers />
            </div>
            <p>Total Students</p>
            <h3>{totalStudents}</h3>
          </div>
          <div className="metric-box">
            <div className="metric-icon present">
              <FaUserCheck />
            </div>
            <p>Present Today</p>
            <h3>
              {presentCount} <span>({presentPercentage}%)</span>
            </h3>
          </div>
          <div className="metric-box">
            <div className="metric-icon absent">
              <FaUserTimes />
            </div>
            <p>Absent Today</p>
            <h3>
              {absentCount} <span>({absentPercentage}%)</span>
            </h3>
          </div>
          <div className="metric-box">
            <div className="metric-icon late">
              <FaClock />
            </div>
            <p>Late Today</p>
            <h3>
              {lateCount} <span>({latePercentage}%)</span>
            </h3>
          </div>
        </div>

        {/* Charts row */}
        <div className="content-grid">
          <div className="chart-box">
            <div className="chart-header">
              <h3>
                <FaChartPie /> Today's Attendance
              </h3>
              <span className="chart-date">
                {new Date().toLocaleDateString("en-US", {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                })}
              </span>
            </div>
            <div className="chart-container">
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ name, percent }) =>
                        `${name}: ${(percent * 100).toFixed(0)}%`
                      }
                    >
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="no-data-message">
                  <FaInfoCircle className="no-data-icon" />
                  <p>No attendance data available for today</p>
                </div>
              )}
            </div>
          </div>

          <div className="chart-box">
            <div className="chart-header">
              <h3>
                <FaChartLine /> Weekly Attendance Trend
              </h3>
              <span className="chart-date">Last 7 Days</span>
            </div>
            <div className="chart-container">
              {weeklyData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={weeklyData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="present" stroke="#4CAF50" activeDot={{ r: 8 }} />
                    <Line type="monotone" dataKey="absent" stroke="#F44336" />
                    <Line type="monotone" dataKey="late" stroke="#FF9800" />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="no-data-message">
                  <FaInfoCircle className="no-data-icon" />
                  <p>No weekly attendance data available</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Info cards row */}
        <div className="content-grid">
          <div className="info-box time-info-box">
            <div className="time-content">
              <span className="time-icon">☀️</span>
              <div>
                <p className="current-time">{formatTime(currentTime)}</p>
                <p className="realtime-insight">Realtime Insight</p>
              </div>
            </div>
            <p className="today-date">
              Today:{" "}
              {new Date().toLocaleDateString("en-US", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </p>
          </div>

          <div className="info-box upcoming-events">
            <h3>
              <FaExclamationTriangle /> Upcoming Events
            </h3>
            {nextHoliday ? (
              <div className="event-item">
                <div className="event-date">
                  {nextHoliday.toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  })}
                </div>
                <div className="event-details">
                  <p className="event-title">Holiday</p>
                  <p className="event-desc">
                    {nextHoliday.toLocaleDateString("en-US", {
                      weekday: "long",
                      month: "long",
                      day: "numeric",
                    })}
                  </p>
                </div>
              </div>
            ) : (
              <p>No upcoming events</p>
            )}
          </div>

          <div className="info-box notification-box">
            <p className="notification-title">
              <strong>Recent Notices</strong>
            </p>
            {notices.length > 0 ? (
              <>
                {notices.slice(0, 3).map((notice) => (
                  <div key={notice.id} className="notification-item">
                    <div className="notification-title-container">
                      {getPriorityIcon(notice.priority)}
                      <p className="notification-title">{notice.title}</p>
                    </div>
                    <small className="notification-text">
                      {notice.description.substring(0, 50)}...
                    </small>
                    <small className="notification-date">
                      {new Date(notice.createdAt).toLocaleDateString()}
                    </small>
                  </div>
                ))}
                {notices.length > 3 && (
                  <a href="/admin/notices" className="read-more-link">
                    View All Notices
                  </a>
                )}
              </>
            ) : (
              <p>No recent notices.</p>
            )}
          </div>

          <div className="info-box attendance-summary">
            <h3>
              <FaCheckCircle /> Attendance Summary
            </h3>
            <div className="summary-stats">
              <div className="summary-stat">
                <span className="stat-value">{presentPercentage}%</span>
                <span className="stat-label">Attendance Rate</span>
              </div>
              <div className="summary-stat">
                <span className="stat-value">{lateCount}</span>
                <span className="stat-label">Late Arrivals</span>
              </div>
              <div className="summary-stat">
                <span className="stat-value">{absentCount}</span>
                <span className="stat-label">Absent Today</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
