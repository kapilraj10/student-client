import React from "react";
import 'bootstrap/dist/css/bootstrap.min.css';
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Frontpage from "./Frontpage";
import LoginPage from "./LoginPage";
import { RoutineProvider } from './RoutineContext'; 



// Import Admin components 
import AdminLogin from "./Admin/AdminLogin";
import Adminsignup from "./Admin/Adminsignup";
import Dashboard from "./Admin/Dashboard";
import Attendance from "./Admin/Attendance";
import TAttendance from "./Admin/TAttendance";
import Scan from "./Admin/Scan";
import Sidebar from "./Admin/Sidebar";
import Notice from "./Admin/Notice";
import Routine from "./Admin/Routine";
import Profile from "./Admin/Profile";
import Setting from "./Admin/Setting";
import StudentList from "./Admin/Students/StudentList";
import TeacherList from "./Admin/Teachers/TeacherList";


// Import Student components 
import StudentLogin from "./Student/StudentLogin";
import StudentDashboard from './Student/StudentDashboard';
import Studentprofile from './Student/StudentProfile';
import StudentSetting from './Student/StudentSetting'; 
// import StudentCourses from './assets/Student/StudentCourses'; 
import StudentAttendance from './Student/StudentAttendance'; 
// import StudentAssignment from './assets/Student/StudentAssignment'; 
// import StudentNotices from './assets/Student/StudentNotices'; 
import StudentRoutine from './Student/StudentRoutine'; 



// Import Teacher components 
import TeacherLogin from "./Teacher/TeacherLogin";
import TeacherDashboard from './Teacher/TeacherDashboard';
import TeacherCourses from './Teacher/TeacherCourses';
import TeacherAttendance from './Teacher/TeacherAttendance';
// import TeacherStudents from './assets/Teacher/TeacherStudents';
// import TeacherNotices from './assets/Teacher/TeacherNotices';
import TeacherRoutine from './Teacher/TeacherRoutine';
import TeacherProfile from './Teacher/TeacherProfile';
import TeacherSetting from './Teacher/TeacherSetting';






function App() {
  return (
      <RoutineProvider> 
    <Router>
      <Routes>
        <Route path="/" element={<Frontpage />} />
        <Route path="/login" element={<LoginPage />} />
        {/* <Route path="/routineprovider" element={<RoutineContext />} /> */}


        
        {/* routes for admin  */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/signup" element={<Adminsignup />} />
        <Route path="/admin/dashboard" element={<Dashboard />} />
        <Route path="/admin/attendance" element={<Attendance />} />
        <Route path="/admin/tattendance" element={<TAttendance />} />
        <Route path="/admin/scan" element={<Scan />} />
        <Route path="/admin/sidebar" element={<Sidebar />} />
        <Route path="/admin/notice" element={<Notice />} />
        <Route path="/admin/routine" element={<Routine />} />
        <Route path="/admin/profile" element={<Profile />} />
        <Route path="admin/Setting" element={<Setting />} />
        <Route path="/admin/students/studentlist" element={<StudentList />} />
        <Route path="/admin/teachers/teacherlist" element={<TeacherList />} />



        {/* routes for student  */}
        <Route path="/student/login" element={<StudentLogin />} />
        <Route path="/student/studentdashboard" element={<StudentDashboard />} />
        {/* <Route path="/student/studentcourses" element={<StudentCourses />} /> */}
        <Route path="/student/studentattendance" element={<StudentAttendance />} />
        {/* <Route path="/student/studentassignment" element={<StudentAssignment />} /> */}
        {/* <Route path="/student/studentnotices" element={<StudentNotices />} /> */}
        <Route path="/student/studentroutine" element={<StudentRoutine />} />
        <Route path="/student/studentprofile" element={<Studentprofile />} />
        <Route path="/student/studentsetting" element={<StudentSetting />} /> 


       

        {/* routes for teacher  */}
        <Route path="/student/login" element={<StudentLogin />} />
        <Route path="/teacher/login" element={<TeacherLogin />} />
        <Route path="/teacher/teacherdashboard" element={<TeacherDashboard />} />
        <Route path="/teacher/teachercourses" element={<TeacherCourses />} />
        <Route path="/teacher/teacherattendance" element={<TeacherAttendance />} />
        {/* <Route path="/teacher/teacherstudents" element={<TeacherStudents />} /> */}
        {/* <Route path="/teacher/teachernotices" element={<TeacherNotices />} /> */}
        <Route path="/teacher/teacherroutine" element={<TeacherRoutine />} />
        <Route path="/teacher/teacherprofile" element={<TeacherProfile />} />
        <Route path="/teacher/teachersetting" element={<TeacherSetting />} />



      </Routes>
    </Router>
    </RoutineProvider>
  );
}

export default App;