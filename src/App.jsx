import React, { useState } from 'react';

// --- Components & Pages ---
import Navbar from './Components/Navbar';
import Home from './Pages/Home';
import Login from './Pages/Login';
import Register from './Pages/Register';
import ForgotPassword from './Pages/ForgotPassword';
import StudentProfile from './Pages/StudentProfile';
import InstructorProfile from './Pages/InstructorProfile';
import EmployerProfile from './Pages/EmployerProfile';
import AdminProfile from './Pages/AdminProfile';
import Projects from './Pages/Projects'; 
import CourseManagement from './Pages/CourseManagement';
import InstructorSearch from './Pages/InstructorSearch'; // NEW
import PublicInstructorProfile from './Pages/PublicInstructorProfile'; // NEW
import StudentProjects from './Pages/StudentProjects';

function App() {
  const [currentView, setCurrentView] = useState('home');
  const [user, setUser] = useState(null); 
  const [viewedInstructor, setViewedInstructor] = useState(null); // NEW: Tracks which instructor you clicked on

  const handleLogin = (email, role) => {
    setUser({ email, role });
    setCurrentView('profile'); 
  };

  const handleLogout = () => {
    setUser(null);
    setCurrentView('home'); 
  };

  return (
    <div style={{ backgroundColor: '#f9fafb', minHeight: '100vh', fontFamily: "'Space Grotesk', sans-serif" }}>
      
      <Navbar user={user} setCurrentView={setCurrentView} />

      <main>
        {currentView === 'home' && <Home setCurrentView={setCurrentView} />}

        {currentView === 'login' && (
          <Login onLogin={handleLogin} onSwitchToRegister={() => setCurrentView('register')} onForgotPassword={() => setCurrentView('forgotPassword')} />
        )}

        {currentView === 'register' && <Register onSwitchToLogin={() => setCurrentView('login')} />}

        {currentView === 'forgotPassword' && <ForgotPassword onBackToLogin={() => setCurrentView('login')} />}

        {currentView === 'projects' && <Projects setCurrentView={setCurrentView} />}

        {currentView === 'courses' && <CourseManagement user={user} onBack={() => setCurrentView('profile')} />}

        {/* --- NEW ROUTES FOR PHASE 4 --- */}
        {currentView === 'instructors' && (
          <InstructorSearch 
            setCurrentView={setCurrentView} 
            setViewedInstructor={setViewedInstructor} 
          />
        )}

        {currentView === 'public-instructor-profile' && (
          <PublicInstructorProfile 
            instructor={viewedInstructor} 
            onBack={() => setCurrentView('instructors')} 
          />
        )}
        {/* ------------------------------ */}

       {currentView === 'student-projects' && user && (
          <StudentProjects user={user} onBack={() => setCurrentView('profile')} />
        )}

        {currentView === 'profile' && user && (
          <>
            {user.role === 'Student' && <StudentProfile user={user} onLogout={handleLogout} setCurrentView={setCurrentView} />}
            {user.role === 'Course Instructor' && <InstructorProfile user={user} onLogout={handleLogout} />}
            {user.role === 'Administrator' && <AdminProfile user={user} onLogout={handleLogout} setCurrentView={setCurrentView} />}
            {user.role === 'Employer' && <EmployerProfile user={user} onLogout={handleLogout} />}
          </>
        )}
      </main>
    </div>
  );
}

export default App;