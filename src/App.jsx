import React, { useState, useEffect } from 'react';

import Navbar from './Components/Navbar';
import NavBar2 from './Components/NavBar2';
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
import PublicProjectDetail from './Pages/PublicProjectDetail';
import MyInvitations from './Pages/MyInvitations';
import InstructorSidebar from './Components/Instructorsidebar';
import StudentSidebar from './Components/StudentSidebar';
import EmployerSidebar from './Components/EmployerSidebar';
import AdminSidebar from './Components/AdminSidebar';
import AdminNavBar from './Components/AdminNavBar';
import ManageInternshipsE from './Pages/ManageInternshipsE';
import EmployerNotificationsPage from './Pages/EmployerNotificationsPage';
import StudentInternshipSearch from './Pages/StudentInternshipSearch';
import HomeInstructor from './Pages/HomeInstructor';
import Settings from './Pages/Settings';
import Notifications from './Pages/Notifications';
import Portfolios from './Pages/Portfolios';
import EmployerHome from './Pages/EmployerHome';
import PublicPortfolio from './Pages/PublicPortfolio';
import Messages from './Pages/Messages';
import CourseRequests from './Pages/AdminCourseRequests';
import UserList from './Pages/AdminUserList';
import EmployerApplications from './Pages/EmployerApplications';
import CreateAdmin from './Pages/CreateAdmin';
import AdminFlaggedProjects from './Pages/AdminFlaggedProjects';
import AdminAppeals from './Pages/AdminAppeals';
import { dummyUsers, dummyCourseRequests, dummyCourses, dummyNotifications, dummyStudentsWithProjects } from './DummyData/dummy';
import SavedItems from './Pages/SavedItems';

const PUBLIC_VIEWS = ['login', 'register', 'forgotPassword'];

function App() {
  const [currentView, setCurrentView] = useState('login');
  const [user, setUser] = useState(null);
  const [viewedInstructor, setViewedInstructor] = useState(null);
  const [selectedProject, setSelectedProject] = useState(null);
  const [searchSelectedProject, setSearchSelectedProject] = useState(null);
  const [selectedPortfolio, setSelectedPortfolio] = useState(null);
  const [previousView, setPreviousView] = useState(null);
 
  const [employerLightMode, setEmployerLightMode] = useState(
    () => localStorage.getItem('guc_employer_theme') === 'light'
  );
  const [globalLightMode, setGlobalLightMode] = useState(
    () => localStorage.getItem('guc_global_theme') === 'light'
  );
  const [adminLightMode, setAdminLightMode] = useState(
    () => localStorage.getItem('guc_admin_theme') === 'light'
  );

  const toggleAdminTheme = () => {
    const next = !adminLightMode;
    setAdminLightMode(next);
    localStorage.setItem('guc_admin_theme', next ? 'light' : 'dark');
  };

  const toggleEmployerTheme = () => {
    const next = !employerLightMode;
    setEmployerLightMode(next);
    localStorage.setItem('guc_employer_theme', next ? 'light' : 'dark');
  };

  const toggleGlobalTheme = () => {
    const next = !globalLightMode;
    setGlobalLightMode(next);
    localStorage.setItem('guc_global_theme', next ? 'light' : 'dark');
  };

  const handleToggleTheme = () => {
    if (user?.role === 'Employer') toggleEmployerTheme();
    else if (user?.role === 'Administrator') toggleAdminTheme();
    else toggleGlobalTheme();
  };

  const activeLightMode = user?.role === 'Employer' ? employerLightMode : user?.role === 'Administrator' ? adminLightMode : globalLightMode;

  const handleLogin = (email, role) => {
    setUser({ email, role });
    if (role === 'Employer') setCurrentView('employer-home');
    else if (role === 'Student' || role === 'Course Instructor') setCurrentView('student-home');
    else setCurrentView('profile');
  };

  const handleLogout = () => {
    setUser(null);
    setCurrentView('login');
  };

  const showSidebar = user && !PUBLIC_VIEWS.includes(currentView);
  
  useEffect(() => {
    const existingUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
    if (existingUsers.length === 0) {
        localStorage.setItem('guc_users', JSON.stringify(dummyUsers));
    }

    const existingRequests = JSON.parse(localStorage.getItem('guc_course_requests')) || [];
    if (existingRequests.length === 0) {
        localStorage.setItem('guc_course_requests', JSON.stringify(dummyCourseRequests));
    }

    const existingCourses = JSON.parse(localStorage.getItem('guc_courses')) || [];
    if (existingCourses.length === 0) {
        localStorage.setItem('guc_courses', JSON.stringify(dummyCourses));
    }
    const existingNotifications = JSON.parse(localStorage.getItem('guc_notifications')) || [];
    if (existingNotifications.length === 0) {
        localStorage.setItem('guc_notifications', JSON.stringify(dummyNotifications));
    }
    const existingUsersForProjects = JSON.parse(localStorage.getItem('guc_users')) || [];
    const hasStudentsWithProjects = existingUsersForProjects.some(u => 
        u.role === 'Student' && u.projects && u.projects.length > 0
    );
    if (!hasStudentsWithProjects) {
        const merged = existingUsersForProjects.map(u => {
            const match = dummyStudentsWithProjects.find(s => s.email === u.email);
            return match ? { ...u, ...match } : u;
        });
        const newStudents = dummyStudentsWithProjects.filter(s => 
            !existingUsersForProjects.some(u => u.email === s.email)
        );
        localStorage.setItem('guc_users', JSON.stringify([...merged, ...newStudents]));
    }
  }, []);

  const hasFixedSidebar = showSidebar && ['Student', 'Course Instructor', 'Employer', 'Administrator'].includes(user?.role);

  const mainStyle = {
    marginLeft: hasFixedSidebar ? '240px' : '0px',
    transition: 'margin-left 0.2s ease',
    boxSizing: 'border-box'
  };

  return (
   <div style={{ backgroundColor: activeLightMode ? '#F7F4ED' : '#0C0C0C', minHeight: '100vh', fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif" }}>
      
      {showSidebar && ['Student', 'Course Instructor', 'Employer'].includes(user?.role) && (
        <NavBar2
          user={user}
          setCurrentView={setCurrentView}
          handleLogout={handleLogout}
          lightMode={activeLightMode}
        />
      )}

      {showSidebar && user?.role === 'Administrator' && (
        <AdminNavBar
          user={user}
          setCurrentView={setCurrentView}
          handleLogout={handleLogout}
          lightMode={adminLightMode}
        />
      )}

      {showSidebar && user.role === 'Student' && (
        <StudentSidebar setCurrentView={setCurrentView} currentView={currentView} handleLogout={handleLogout} user={user} lightMode={globalLightMode} toggleTheme={toggleGlobalTheme} />
      )}
      {showSidebar && user.role === 'Course Instructor' && (
        <InstructorSidebar setCurrentView={setCurrentView} currentView={currentView} handleLogout={handleLogout} user={user} lightMode={globalLightMode} toggleTheme={toggleGlobalTheme} />
      )}
      {showSidebar && user.role === 'Employer' && (
        <EmployerSidebar setCurrentView={setCurrentView} currentView={currentView} handleLogout={handleLogout} user={user} lightMode={employerLightMode} toggleTheme={toggleEmployerTheme} />
      )}
      {showSidebar && user.role === 'Administrator' && (
        <AdminSidebar setCurrentView={setCurrentView} currentView={currentView} handleLogout={handleLogout} user={user} lightMode={adminLightMode} toggleTheme={toggleAdminTheme} />
      )}

      <main style={mainStyle}>
        {currentView === 'settings' && user && <Settings user={user} lightMode={activeLightMode} toggleTheme={handleToggleTheme} />}
        {currentView === 'home' && <Home setCurrentView={setCurrentView} />}

        {currentView === 'login' && (
          <Login onLogin={handleLogin} onSwitchToRegister={() => setCurrentView('register')} onForgotPassword={() => setCurrentView('forgotPassword')} />
        )}

        {currentView === 'register' && <Register onSwitchToLogin={() => setCurrentView('login')} />}

        {currentView === 'forgotPassword' && <ForgotPassword onBackToLogin={() => setCurrentView('login')} />}

        {currentView === 'student-home' && user && <HomeInstructor user={user} lightMode={activeLightMode} />}

        {currentView === 'employer-home' && user && user.role === 'Employer' && (
          <EmployerHome user={user} setCurrentView={setCurrentView} lightMode={employerLightMode} />
        )}

        {currentView === 'project-detail-from-search' && user && searchSelectedProject && (
          <ProjectDetail
            projectId={searchSelectedProject.projectId}
            ownerEmail={searchSelectedProject.ownerEmail}
            user={user}
            onBack={() => setCurrentView('projects')}
            setCurrentView={setCurrentView}
            setSelectedProject={setSelectedProject}
            setSelectedPortfolio={setSelectedPortfolio}
            setViewedInstructor={setViewedInstructor}
            lightMode={activeLightMode}
          />
        )}

        {/* 1. Projects passes a clearer for selectedProject to kill stale portfolio data */}
        {currentView === 'projects' && (
          <Projects
            setCurrentView={setCurrentView}
            user={user}
            lightMode={activeLightMode}
            setSearchSelectedProject={setSearchSelectedProject}
            setSelectedProject={() => setSelectedProject(null)}
          />
        )}

        {/* 2. Detail View accurately routes back depending on which state is currently holding the payload */}
        {currentView === 'public-project-detail' && (searchSelectedProject || selectedProject) && (
          <PublicProjectDetail
            project={searchSelectedProject || selectedProject}
            user={user}
            onBack={() => {
              if (searchSelectedProject) {
                setCurrentView('projects');
              } else {
                setCurrentView('public-portfolio');
              }
              
            }}
            lightMode={activeLightMode}
          />
        )}

        {currentView === 'courses' && <CourseManagement user={user} onBack={() => setCurrentView('profile')} lightMode={user?.role === 'Employer' ? employerLightMode : false} />}

        {currentView === 'instructors' && (
            <InstructorSearch
                setCurrentView={setCurrentView}
                setViewedInstructor={setViewedInstructor}
                lightMode={activeLightMode}
                user={user}
            />
        )}

        {currentView === 'saved-items' && user && (
            <SavedItems
                user={user}
                onBack={() => setCurrentView('profile')}
                setCurrentView={setCurrentView}
                setSearchSelectedProject={setSearchSelectedProject}
                setViewedInstructor={setViewedInstructor}
                lightMode={activeLightMode}
                
            />
        )}

        {currentView === 'public-instructor-profile' && (
          <PublicInstructorProfile
            instructor={viewedInstructor}
            onBack={() => setCurrentView('instructors')}
            lightMode={activeLightMode}
          />
        )}

        {currentView === 'student-projects' && user && (
          <StudentProjects
            user={user}
            onBack={() => setCurrentView('profile')}
            setCurrentView={setCurrentView}
            setSelectedProject={setSelectedProject}
            lightMode={activeLightMode}
          />
        )}

        {currentView === 'project-detail' && user && selectedProject && (
          <ProjectDetail
            projectId={selectedProject.projectId}
            ownerEmail={selectedProject.ownerEmail}
            user={user}
            onBack={() => setCurrentView(selectedProject.ownerEmail === user.email ? 'student-projects' : 'my-invitations')}
            setCurrentView={setCurrentView}
            setSelectedPortfolio={setSelectedPortfolio}
            setViewedInstructor={setViewedInstructor}
            lightMode={activeLightMode}
          />
        )}

        {currentView === 'portfolios' && user && (
          <Portfolios
            user={user}
            onBack={() => setCurrentView('profile')}
            setCurrentView={(view) => { setPreviousView('portfolios'); setCurrentView(view); }}
            setSelectedPortfolio={setSelectedPortfolio}
            lightMode={activeLightMode}
          />
        )}

        {/* 3. Portfolio passes a clearer for searchSelectedProject to kill stale search data */}
        {currentView === 'public-portfolio' && user && selectedPortfolio && (
          <PublicPortfolio
            ownerEmail={selectedPortfolio}
            user={user}
            onBack={() => setCurrentView(previousView || 'portfolios')}
            setCurrentView={setCurrentView}
            setSelectedProject={setSelectedProject}
            setSearchSelectedProject={() => setSearchSelectedProject(null)}
            lightMode={activeLightMode}
          />
        )}

        {currentView === 'public-portfolio-project' && user && selectedProject && (
          <ProjectDetail
            projectId={selectedProject.projectId}
            ownerEmail={selectedProject.ownerEmail}
            user={user}
            readOnly={true}
            onBack={() => setCurrentView('public-portfolio')}
            setCurrentView={setCurrentView}
            setSelectedPortfolio={setSelectedPortfolio}
            setViewedInstructor={setViewedInstructor}
            lightMode={activeLightMode}
          />
        )}
        
        {currentView === 'my-invitations' && user && (
          <MyInvitations
            user={user}
            onBack={() => setCurrentView('profile')}
            setCurrentView={setCurrentView}
            setSelectedProject={setSelectedProject}
            lightMode={activeLightMode}
          />
        )}

        {currentView === 'notifications' && user && (
          <Notifications
            user={user}
            onBack={() => setCurrentView('profile')}
            lightMode={activeLightMode}
          />
        )}

        {currentView === 'messages' && user && (
          <Messages 
            user={user} 
            lightMode={activeLightMode} 
          />
        )}

        {currentView === 'manage-internships' && user && user.role === 'Employer' && (
          <ManageInternshipsE user={user} onBack={() => setCurrentView('profile')} lightMode={employerLightMode} setCurrentView={(view) => { setPreviousView('manage-internships'); setCurrentView(view); }} setSelectedPortfolio={setSelectedPortfolio} />
        )}

        {currentView === 'create-internship' && user && user.role === 'Employer' && (
          <ManageInternshipsE user={user} onBack={() => setCurrentView('profile')} autoOpenModal={true} lightMode={employerLightMode} setCurrentView={(view) => { setPreviousView('create-internship'); setCurrentView(view); }} setSelectedPortfolio={setSelectedPortfolio} />
        )}

        {currentView === 'employer-notifications' && user && user.role === 'Employer' && (
          <EmployerNotificationsPage user={user} setCurrentView={setCurrentView} lightMode={employerLightMode} />
        )}

        {currentView === 'search-internships' && user && (user.role === 'Student' || user.role === 'Course Instructor') && (
          <StudentInternshipSearch user={user} setCurrentView={setCurrentView} lightMode={activeLightMode} />
        )}

        {currentView === 'profile' && user && (
          <>
            {user.role === 'Student' && <StudentProfile user={user} onLogout={handleLogout} setCurrentView={setCurrentView} lightMode={globalLightMode} />}
            {user.role === 'Course Instructor' && <InstructorProfile user={user} onLogout={handleLogout} setCurrentView={setCurrentView} lightMode={globalLightMode} />}
            {user.role === 'Administrator' && <AdminProfile user={user} onLogout={handleLogout} setCurrentView={setCurrentView} lightMode={adminLightMode} />}
            {user.role === 'Employer' && <EmployerProfile user={user} onLogout={handleLogout} setCurrentView={setCurrentView} lightMode={employerLightMode} />}
          </>
        )}
        
        {currentView === 'course-requests' && user && user.role === 'Administrator' && (
            <CourseRequests user={user} onBack={() => setCurrentView('profile')} lightMode={adminLightMode} />
        )}
        
        {currentView === 'user-list' && user && user.role === 'Administrator' && (
            <UserList user={user} onBack={() => setCurrentView('profile')} lightMode={adminLightMode} />
        )}
        
        {currentView === 'employer-applications' && user && user.role === 'Administrator' && (
            <EmployerApplications user={user} onBack={() => setCurrentView('profile')} lightMode={adminLightMode} />
        )}
        
        {currentView === 'create-admin' && user && user.role === 'Administrator' && (
            <CreateAdmin user={user} onBack={() => setCurrentView('profile')} lightMode={adminLightMode} />
        )}

        {currentView === 'admin-flagged-projects' && user && user.role === 'Administrator' && (
            <AdminFlaggedProjects user={user} onBack={() => setCurrentView('profile')} lightMode={adminLightMode} />
        )}

        {currentView === 'admin-appeals' && user && user.role === 'Administrator' && (
            <AdminAppeals user={user} onBack={() => setCurrentView('profile')} lightMode={adminLightMode} />
        )}
      </main>
    </div>
  );
}

export default App;