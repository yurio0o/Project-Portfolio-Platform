import React, { useState, useEffect } from 'react';

const getTheme = (light) => light ? {
  black: '#F7F4ED', black2: '#FFFFFF', black3: '#EFF0E8',
  border: '#DEDAD0', gold: '#A67C1E',
  white: '#1A1714', muted: '#6E6659', muted2: '#ABA498',
  green: '#1A6B3C', red: '#B91C1C',
  fontDisplay: "'Lora', Georgia, serif",
  fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
  radius: '14px', radiusLg: '20px',
} : {
  black: '#0C0C0C', black2: '#141414', black3: '#1C1C1C',
  border: '#303030', gold: '#C9A84C',
  white: '#F9F6EE', muted: '#888070', muted2: '#5A554A',
  green: '#4CAF76', red: '#D94F4F',
  fontDisplay: "'Lora', Georgia, serif",
  fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
  radius: '14px', radiusLg: '20px',
};

function EmployerNotificationsPage({ user, setCurrentView, lightMode = false }) {
  const [notifications, setNotifications] = useState([]);
  const D = getTheme(lightMode);

  useEffect(() => {
    if (!user?.email) return;
    const allUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
    const me = allUsers.find(u => u.email === user.email);
    const notifs = me?.employerNotifications || [];
    setNotifications(notifs);

    // Mark all as read
    const updatedUsers = allUsers.map(u =>
      u.email === user.email
        ? { ...u, employerNotifications: (u.employerNotifications || []).map(n => ({ ...n, isRead: true })) }
        : u
    );
    localStorage.setItem('guc_users', JSON.stringify(updatedUsers));
  }, [user?.email]);

  const clearAll = () => {
    const allUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
    const updatedUsers = allUsers.map(u =>
      u.email === user.email ? { ...u, employerNotifications: [] } : u
    );
    localStorage.setItem('guc_users', JSON.stringify(updatedUsers));
    setNotifications([]);
  };

  const formatDate = (iso) => {
    const d = new Date(iso);
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) +
      ' · ' + d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div style={{ padding: '40px 20px', display: 'flex', justifyContent: 'center', fontFamily: D.fontBody, backgroundColor: D.black, minHeight: '100vh' }}>
      <div style={{ width: '100%', maxWidth: '620px' }}>

        {/* Page Title */}
        <div style={{ marginBottom: '28px' }}>
          <div style={{ width: '36px', height: '2px', backgroundColor: D.gold, marginBottom: '14px' }} />
          <h2 style={{ margin: '0 0 6px', fontFamily: D.fontDisplay, fontWeight: 600, fontSize: '1.6rem', color: D.white }}>
            Notifications
          </h2>
          <p style={{ margin: 0, color: D.muted, fontSize: '0.88rem' }}>
            New applications and updates for your internship postings
          </p>
        </div>

        {/* Actions row */}
        {notifications.length > 0 && (
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '16px' }}>
            <button
              onClick={clearAll}
              style={{ background: 'none', border: 'none', color: D.muted, cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600, fontFamily: D.fontBody, padding: 0 }}
              onMouseEnter={e => e.currentTarget.style.color = D.red}
              onMouseLeave={e => e.currentTarget.style.color = D.muted}
            >
              Clear all
            </button>
          </div>
        )}

        {/* Notification List */}
        {notifications.length === 0 ? (
          <div style={{ backgroundColor: D.black2, border: `1px solid ${D.border}`, borderRadius: D.radiusLg, padding: '60px 30px', textAlign: 'center' }}>
            <div style={{ width: '56px', height: '56px', borderRadius: '50%', backgroundColor: 'rgba(136,128,112,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', color: D.muted }}>
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
                <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
              </svg>
            </div>
            <p style={{ color: D.muted, margin: 0, fontSize: '0.9rem' }}>No notifications yet</p>
            <p style={{ color: D.muted2, margin: '6px 0 0', fontSize: '0.82rem' }}>
              You'll be notified here when students apply to your internships
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {notifications.map((n, i) => (
              <div
                key={n.id || i}
                style={{
                  backgroundColor: D.black2,
                  border: `1px solid ${D.border}`,
                  borderLeft: `3px solid ${D.gold}`,
                  borderRadius: D.radius,
                  padding: '16px 20px',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '14px',
                }}
              >
                {/* Icon */}
                <div style={{ width: '38px', height: '38px', borderRadius: '10px', backgroundColor: 'rgba(201,168,76,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: D.gold, flexShrink: 0, marginTop: '1px' }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                    <circle cx="12" cy="7" r="4"></circle>
                  </svg>
                </div>

                {/* Content */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, color: D.white, fontSize: '0.9rem', marginBottom: '3px' }}>
                    New Application
                  </div>
                  <div style={{ color: D.muted, fontSize: '0.85rem', lineHeight: '1.45' }}>
                    <span style={{ color: D.white, fontWeight: 600 }}>{n.applicantName || n.applicantEmail}</span>
                    {' applied for '}
                    <span style={{ color: D.gold, fontWeight: 600 }}>"{n.internshipTitle}"</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '8px' }}>
                    <span style={{ color: D.muted2, fontSize: '0.75rem' }}>{formatDate(n.date)}</span>
                    <button
                      onClick={() => setCurrentView('manage-internships')}
                      style={{ background: 'none', border: 'none', color: D.gold, cursor: 'pointer', fontSize: '0.78rem', fontWeight: 700, fontFamily: D.fontBody, padding: 0 }}
                    >
                      View applicants →
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default EmployerNotificationsPage;
