import React, { useState } from 'react';

function Navbar({ user, setCurrentView, currentView }) {
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);

  // Project invitation badge (guc_notifications) — for Students
  const inviteUnreadCount = React.useMemo(() => {
    if (!user?.email || user?.role !== 'Student') return 0;
    const notifs = JSON.parse(localStorage.getItem('guc_notifications')) || [];
    return notifs.filter(n => n.toEmail === user.email && !n.read).length;
  }, [user, currentView]);

  // Internship notification badge (guc_users[].notifications) — for Students
  const getUnreadCount = () => {
    if (!user || user.role !== 'Student') return 0;
    const allUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
    const me = allUsers.find(u => u.email === user.email);
    return (me?.notifications || []).filter(n => !n.isRead).length;
  };

  const getNotifications = () => {
    if (!user || user.role !== 'Student') return [];
    const allUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
    return allUsers.find(u => u.email === user.email)?.notifications || [];
  };

  const markAllRead = () => {
    const allUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
    const updated = allUsers.map(u =>
      u.email === user.email ? { ...u, notifications: (u.notifications || []).map(n => ({ ...n, isRead: true })) } : u
    );
    localStorage.setItem('guc_users', JSON.stringify(updated));
    setShowNotifDropdown(false);
  };

  const unreadCount = getUnreadCount();
  const notifications = getNotifications();

  return (
    <nav style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '20px 40px',
      backgroundColor: '#ffffff',
      borderBottom: '1px solid #eaeaea',
      fontFamily: "'Space Grotesk', sans-serif",
      width: '100vw',
      position: 'relative',
      left: '50%',
      transform: 'translateX(-50%)',
      boxSizing: 'border-box',
    }}>

      <div
        style={{ fontSize: '1.5em', fontWeight: 'bold', color: '#222', cursor: 'pointer' }}
        onClick={() => setCurrentView('home')}
      >
        GUC <span style={{ fontWeight: 'normal', color: '#888' }}>Portfolio</span>
      </div>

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

        {/* Project invitations — Students only */}
        {user?.role === 'Student' && (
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
            {inviteUnreadCount > 0 && (
              <span style={{ backgroundColor: '#dc3545', color: 'white', fontSize: '0.7em', padding: '1px 6px', borderRadius: '10px', fontWeight: 'bold' }}>
                {inviteUnreadCount}
              </span>
            )}
          </span>
        )}

        {/* Employer: My Jobs */}
        {user?.role === 'Employer' && (
          <span
            onClick={() => setCurrentView('manage-internships')}
            style={{
              color: currentView === 'manage-internships' ? '#6366F1' : '#555',
              cursor: 'pointer',
              fontWeight: currentView === 'manage-internships' ? 'bold' : '500',
              padding: '6px 12px',
              borderRadius: '8px',
              backgroundColor: currentView === 'manage-internships' ? 'rgba(99,102,241,0.08)' : 'transparent',
              border: currentView === 'manage-internships' ? '1px solid rgba(99,102,241,0.2)' : '1px solid transparent',
              transition: 'all 0.2s'
            }}
          >
            My Jobs
          </span>
        )}

        {/* Internship notification bell — Students only */}
        {user?.role === 'Student' && (
          <div style={{ position: 'relative' }}>
            <button
              onClick={() => setShowNotifDropdown(!showNotifDropdown)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', position: 'relative', padding: '6px', display: 'flex', alignItems: 'center' }}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={unreadCount > 0 ? '#d97706' : '#555'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
                <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
              </svg>
              {unreadCount > 0 && (
                <span style={{ position: 'absolute', top: 0, right: 0, backgroundColor: '#ef4444', color: 'white', borderRadius: '50%', width: '17px', height: '17px', fontSize: '0.65em', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>
            {showNotifDropdown && (
              <>
                <div onClick={() => setShowNotifDropdown(false)} style={{ position: 'fixed', inset: 0, zIndex: 499 }} />
                <div style={{ position: 'absolute', right: 0, top: '110%', backgroundColor: 'white', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '16px', minWidth: '300px', boxShadow: '0 10px 30px rgba(0,0,0,0.12)', zIndex: 500 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <span style={{ fontWeight: 'bold', color: '#0f172a', fontSize: '0.95em' }}>Notifications</span>
                    {unreadCount > 0 && <button onClick={markAllRead} style={{ background: 'none', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: '0.8em', fontWeight: '600' }}>Mark all read</button>}
                  </div>
                  {notifications.length === 0 ? (
                    <p style={{ color: '#94a3b8', fontSize: '0.9em', margin: 0, textAlign: 'center', padding: '10px 0' }}>No notifications yet.</p>
                  ) : notifications.slice(0, 5).map(n => (
                    <div key={n.id} style={{ padding: '10px 0', borderBottom: '1px solid #f1f5f9', opacity: n.isRead ? 0.6 : 1 }}>
                      <div style={{ fontSize: '0.88em', color: n.type === 'accepted' ? '#166534' : '#991b1b', lineHeight: '1.4', fontWeight: n.isRead ? 'normal' : '600' }}>
                        {n.message}
                      </div>
                      <div style={{ fontSize: '0.78em', color: '#94a3b8', marginTop: '3px' }}>{new Date(n.date).toLocaleDateString()}</div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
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
