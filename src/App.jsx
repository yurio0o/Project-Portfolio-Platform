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

function App() {
  // 1. Core State: Tracks what page we are on and who is logged in
  const [currentView, setCurrentView] = useState('home'); // Defaults to the new Home landing page
  const [user, setUser] = useState(null); 

  // 2. Authentication Handlers
  const handleLogin = (email, role) => {
    setUser({ email, role });
    // After logging in, redirect them straight to their shiny new profile
    setCurrentView('profile'); 
  };

  const handleLogout = () => {
    setUser(null);
    setCurrentView('home'); // Send them back to the landing page on logout
  };

  return (
    <div style={{ backgroundColor: '#f9fafb', minHeight: '100vh', fontFamily: "'Space Grotesk', sans-serif" }}>
      
      {/* The top navigation bar stays visible everywhere */}
      <Navbar user={user} setCurrentView={setCurrentView} />

      {/* Main Content Area - We use simple conditional rendering to swap pages */}
      <main>
        {currentView === 'home' && (
          <Home setCurrentView={setCurrentView} />
        )}

        {currentView === 'login' && (
          <Login 
            onLogin={handleLogin} 
            onSwitchToRegister={() => setCurrentView('register')} 
            onForgotPassword={() => setCurrentView('forgotPassword')} 
          />
        )}

        {currentView === 'register' && (
          <Register 
            onSwitchToLogin={() => setCurrentView('login')} 
          />
        )}

        {currentView === 'forgotPassword' && (
          <ForgotPassword 
            onBackToLogin={() => setCurrentView('login')} 
          />
        )}

        {currentView === 'projects' && (
          <Projects setCurrentView={setCurrentView} />
        )}

        {currentView === 'courses' && (
          <CourseManagement 
             user={user} 
             onBack={() => setCurrentView('profile')} 
                  />
       )}

        {/* Profile Routing: Shows the correct dashboard based on their role */}
        {currentView === 'profile' && user && (
  <>
    {user.role === 'Student' && (
      <StudentProfile user={user} onLogout={handleLogout} />
    )}
    
    {user.role === 'Course Instructor' && (
  <InstructorProfile user={user} onLogout={handleLogout} /> 
)}

{user.role === 'Administrator' && (
    <AdminProfile 
        user={user} 
        onLogout={handleLogout}
        setCurrentView={setCurrentView}
    />
)}
    
    {/* Added the new Employer routing here! */}
    {user.role === 'Employer' && (
      <EmployerProfile user={user} onLogout={handleLogout} /> 
    )}
  </>
)}
      </main>
    </div>
  );
}

export default App;