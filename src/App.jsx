import React, { useState } from 'react';

// --- Components & Pages ---
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/forgotPassword';
import StudentProfile from './pages/StudentProfile';
import InstructorProfile from './pages/InstructorProfile';
import Projects from './pages/Projects'; 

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

        {/* Profile Routing: Shows the correct dashboard based on their role */}
        {currentView === 'profile' && user && (
          user.role === 'Student' 
            ? <StudentProfile user={user} onLogout={handleLogout} />
            : <InstructorProfile user={user} onLogout={handleLogout} /> 
            // Note: Employers and Admins would also route here if you build dashboards for them!
        )}
      </main>

    </div>
  );
}

export default App;