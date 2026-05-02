import React from 'react';

function Navbar({ user, setCurrentView, currentView }) {
  const unreadCount = React.useMemo(() => {
    if (!user?.email) return 0;
    const notifs = JSON.parse(localStorage.getItem('guc_notifications')) || [];
    return notifs.filter(n => n.toEmail === user.email && !n.read).length;
  }, [user, currentView]);

  return (
    <nav style={{ 
      display: 'flex', 
      justifyContent: 'space-between', 
      alignItems: 'center', 
      padding: '20px 40px', 
      backgroundColor: '#ffffff', 
      borderBottom: '1px solid #eaeaea', 
      fontFamily: "'Space Grotesk', sans-serif"
    }}>
      
      {/* Brand / Logo - Now perfectly wired to go Home */}
      <div 
        style={{ fontSize: '1.5em', fontWeight: 'bold', color: '#222', cursor: 'pointer' }}
        onClick={() => setCurrentView('home')} 
      >
        GUC <span style={{ fontWeight: 'normal', color: '#888' }}>Portfolio</span>
      </div>

      {/* Navigation Links */}
      <div style={{ display: 'flex', gap: '30px', alignItems: 'center' }}>

        {[
          { label: 'Home', view: 'home' },
          { label: 'Projects', view: 'projects' },
          { label: 'Instructors', view: 'instructors' },
        ].map(({ label, view }) => {
          const isActive = currentView === view;
          return (
            <span
              key={view}
              onClick={() => setCurrentView(view)}
              style={{
                color: isActive ? '#6366F1' : '#555',
                cursor: 'pointer',
                fontWeight: isActive ? 'bold' : '500',
                padding: '6px 12px',
                borderRadius: '8px',
                backgroundColor: isActive ? 'rgba(99,102,241,0.08)' : 'transparent',
                border: isActive ? '1px solid rgba(99,102,241,0.2)' : '1px solid transparent',
                transition: 'all 0.2s'
              }}
              onMouseOver={(e) => { if (!isActive) e.currentTarget.style.color = '#000'; }}
              onMouseOut={(e) => { if (!isActive) e.currentTarget.style.color = '#555'; }}
            >
              {label}
            </span>
          );
        })}

        {(user?.role === 'Student' || user?.role === 'Course Instructor') && (
          <span
            onClick={() => setCurrentView('my-invitations')}
            style={{
              color: currentView === 'my-invitations' ? '#6366F1' : '#555',
              cursor: 'pointer',
              fontWeight: currentView === 'my-invitations' ? 'bold' : '500',
              padding: '6px 12px',
              borderRadius: '8px',
              backgroundColor: currentView === 'my-invitations' ? 'rgba(99,102,241,0.08)' : 'transparent',
              border: currentView === 'my-invitations' ? '1px solid rgba(99,102,241,0.2)' : '1px solid transparent',
              transition: 'all 0.2s',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            Invitations
            {unreadCount > 0 && (
              <span style={{ backgroundColor: '#dc3545', color: 'white', fontSize: '0.7em', padding: '1px 6px', borderRadius: '10px', fontWeight: 'bold' }}>
                {unreadCount}
              </span>
            )}
          </span>
        )}

        {user ? (
          <span
            onClick={() => setCurrentView('profile')}
            style={{
              color: currentView === 'profile' ? '#6366F1' : '#555',
              cursor: 'pointer',
              fontWeight: currentView === 'profile' ? 'bold' : '500',
              padding: '6px 12px',
              borderRadius: '8px',
              backgroundColor: currentView === 'profile' ? 'rgba(99,102,241,0.08)' : 'transparent',
              border: currentView === 'profile' ? '1px solid rgba(99,102,241,0.2)' : '1px solid transparent',
              transition: 'all 0.2s'
            }}
          >
            My Profile
          </span>
        ) : (
          <span
            onClick={() => setCurrentView('login')}
            style={{
              color: currentView === 'login' ? '#4f46e5' : '#6366F1',
              cursor: 'pointer',
              fontWeight: 'bold',
              padding: '6px 12px',
              borderRadius: '8px',
              backgroundColor: currentView === 'login' ? 'rgba(99,102,241,0.08)' : 'transparent',
              border: currentView === 'login' ? '1px solid rgba(99,102,241,0.2)' : '1px solid transparent',
              transition: 'all 0.2s'
            }}
          >
            Login
          </span>
        )}
      </div>
    </nav>
  );
}

export default Navbar;