import React, { useState } from 'react';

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
import InstructorSearch from './Pages/InstructorSearch';
import PublicInstructorProfile from './Pages/PublicInstructorProfile';
import StudentProjects from './Pages/StudentProjects';
import ProjectDetail from './Pages/ProjectDetail';
import MyInvitations from './Pages/MyInvitations';
import InstructorSidebar from './Components/Instructorsidebar';
import ManageInternshipsE from './Pages/ManageInternshipsE';
import StudentInternshipSearch from './Pages/StudentInternshipSearch';
import HomeInstructor from './Pages/HomeInstructor';
import Settings from './Pages/Settings';
import Notifications from './Pages/Notifications';

function App() {
  const [currentView, setCurrentView] = useState('home');
  const [user, setUser] = useState(null);
  const [viewedInstructor, setViewedInstructor] = useState(null);
  const [selectedProject, setSelectedProject] = useState(null); // { projectId, ownerEmail }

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

      {!(user?.role === 'Course Instructor') && (
        <Navbar user={user} setCurrentView={setCurrentView} currentView={currentView} />
      )}

      <main>
        {currentView === 'settings' && user && <Settings user={user} />}

        {currentView === 'home' && <Home setCurrentView={setCurrentView} />}

        {currentView === 'login' && (
          <Login onLogin={handleLogin} onSwitchToRegister={() => setCurrentView('register')} onForgotPassword={() => setCurrentView('forgotPassword')} />
        )}

        {currentView === 'register' && <Register onSwitchToLogin={() => setCurrentView('login')} />}

        {currentView === 'forgotPassword' && <ForgotPassword onBackToLogin={() => setCurrentView('login')} />}

        {currentView === 'student-home' && user && <HomeInstructor user={user} />}

        {currentView === 'projects' && <Projects setCurrentView={setCurrentView} user={user} />}

        {currentView === 'courses' && <CourseManagement user={user} onBack={() => setCurrentView('profile')} />}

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

        {currentView === 'student-projects' && user && (
          <StudentProjects
            user={user}
            onBack={() => setCurrentView('profile')}
            setCurrentView={setCurrentView}
            setSelectedProject={setSelectedProject}
          />
        )}

        {currentView === 'project-detail' && user && selectedProject && (
          <ProjectDetail
            projectId={selectedProject.projectId}
            ownerEmail={selectedProject.ownerEmail}
            user={user}
            onBack={() => setCurrentView(selectedProject.ownerEmail === user.email ? 'student-projects' : 'my-invitations')}
          />
        )}

        {currentView === 'my-invitations' && user && (
          <MyInvitations
            user={user}
            onBack={() => setCurrentView('profile')}
            setCurrentView={setCurrentView}
            setSelectedProject={setSelectedProject}
          />
        )}

        {currentView === 'notifications' && user && (
          <Notifications
            user={user}
            onBack={() => setCurrentView('profile')}
            setCurrentView={setCurrentView}
          />
        )}

        {currentView === 'manage-internships' && user && user.role === 'Employer' && (
          <ManageInternshipsE user={user} onBack={() => setCurrentView('profile')} />
        )}

        {currentView === 'search-internships' && user && (user.role === 'Student' || user.role === 'Course Instructor') && (
          <StudentInternshipSearch user={user} setCurrentView={setCurrentView} />
        )}

        {currentView === 'profile' && user && (
          <>
            {user.role === 'Student' && <StudentProfile user={user} onLogout={handleLogout} setCurrentView={setCurrentView} />}
            {user.role === 'Course Instructor' && <InstructorProfile user={user} onLogout={handleLogout} setCurrentView={setCurrentView} />}
            {user.role === 'Administrator' && <AdminProfile user={user} onLogout={handleLogout} setCurrentView={setCurrentView} />}
            {user.role === 'Employer' && <EmployerProfile user={user} onLogout={handleLogout} setCurrentView={setCurrentView} />}
          </>
        )}

        {user?.role === 'Course Instructor' && !['home', 'login', 'register', 'forgotPassword'].includes(currentView) && (
          <InstructorSidebar setCurrentView={setCurrentView} currentView={currentView} handleLogout={handleLogout} user={user} />
        )}
      </main>
    </div>
  );
}

export default App;
