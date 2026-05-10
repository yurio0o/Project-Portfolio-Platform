import React, { useState, useEffect, useRef } from 'react';

const getTheme = (light) => light ? {
  black: '#F7F4ED', black2: '#FFFFFF', black3: '#EFF0E8',
  border: '#DEDAD0', gold: '#A67C1E',
  white: '#1A1714', muted: '#6E6659',
  fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
} : {
  black: '#0C0C0C', black2: '#141414', black3: '#1C1C1C',
  border: '#303030', gold: '#C9A84C',
  white: '#F9F6EE', muted: '#888070',
  fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
};

function AdminNavBar({ user, setCurrentView, handleLogout, lightMode = false }) {
  const [profileOpen, setProfileOpen] = useState(false);
  const [userData, setUserData]       = useState(user);
  const [unreadNotifs, setUnreadNotifs] = useState(0);
  const profileRef = useRef(null);
  const D = getTheme(lightMode);

  // ── live data ──────────────────────────────────────────────────
  const refresh = () => {
    if (!user?.email) return;
    const users = JSON.parse(localStorage.getItem('guc_users')) || [];
    setUserData(users.find(u => u.email?.toLowerCase() === user.email.toLowerCase()) || user);

    const prefs     = JSON.parse(localStorage.getItem('guc_notif_prefs')) || {};
    const myPrefs   = prefs[user.email] || {};
    const typePrefs = myPrefs.types || {};
    const all       = JSON.parse(localStorage.getItem('guc_notifications')) || [];
    setUnreadNotifs(myPrefs.allEnabled === false ? 0 :
      all.filter(n => n.role === user.role && (!n.isRead && !n.read) && typePrefs[n.type] !== false).length
    );
  };

  useEffect(() => {
    refresh();
    window.addEventListener('storage', refresh);
    const id = setInterval(refresh, 1500);
    return () => { window.removeEventListener('storage', refresh); clearInterval(id); };
  }, [user]);

  // ── close profile dropdown on outside click ────────────────────
  useEffect(() => {
    const handler = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const displayName = userData?.firstName
    ? `${userData.firstName} ${userData.lastName}`
    : (userData?.name || userData?.email?.split('@')[0] || 'Admin');
  const profilePic = userData?.profilePicture || userData?.profilePic || userData?.avatar || userData?.image || null;

  const go = (view) => { setCurrentView(view); setProfileOpen(false); };

  if (!user) return null;

  return (
    <header style={{
      position: 'sticky', top: 0, left: 0, right: 0, height: '64px',
      backgroundColor: D.black2, borderBottom: `1px solid ${D.border}`,
      display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center',
      padding: '0 32px', boxSizing: 'border-box', zIndex: 990,
      fontFamily: D.fontBody,
    }}>
      {/* Left: spacer (sidebar occupies this region) */}
      <div />

      {/* Center: welcome greeting */}
      <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', justifyContent: 'center' }}>
        <span style={{ fontSize: '1.1rem', color: D.muted, fontWeight: 500 }}>Welcome,</span>
        <span style={{ fontSize: '1.25rem', color: D.gold, fontWeight: 700, letterSpacing: '-0.01em' }}>{displayName}</span>
      </div>

      {/* Right: notifications + profile */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '22px', justifyContent: 'flex-end', height: '100%' }}>

        {/* Notifications */}
        <div
          onClick={() => go('notifications')}
          title="Notifications"
          style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '3px', cursor: 'pointer', color: D.muted, transition: 'color 0.2s', height: '44px' }}
          onMouseEnter={e => e.currentTarget.style.color = D.gold}
          onMouseLeave={e => e.currentTarget.style.color = D.muted}
        >
          <div style={{ position: 'relative' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 0 1-3.46 0" />
            </svg>
            {unreadNotifs > 0 && (
              <span style={{ position: 'absolute', top: '-5px', right: '-7px', backgroundColor: '#dc3545', color: '#fff', fontSize: '0.6rem', padding: '1px 4px', borderRadius: '10px', fontWeight: 700, lineHeight: 1 }}>
                {unreadNotifs > 9 ? '9+' : unreadNotifs}
              </span>
            )}
          </div>
          <span style={{ fontSize: '0.68rem', fontWeight: 600, lineHeight: 1 }}>Notifications</span>
        </div>

        <div style={{ height: '26px', width: '1px', backgroundColor: D.border }} />

        {/* Profile dropdown */}
        <div ref={profileRef} style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
          <div
            onClick={() => setProfileOpen(!profileOpen)}
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '3px', cursor: 'pointer', height: '44px' }}
            title="Profile"
          >
            {profilePic ? (
              <img src={profilePic} alt="Profile" style={{ width: '28px', height: '28px', borderRadius: '50%', objectFit: 'cover', border: `1px solid ${D.gold}` }} />
            ) : (
              <div style={{ width: '28px', height: '28px', borderRadius: '50%', backgroundColor: 'rgba(201,168,76,0.1)', color: D.gold, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.8rem', border: `1px solid ${D.gold}`, boxSizing: 'border-box' }}>
                {displayName.charAt(0).toUpperCase()}
              </div>
            )}
            <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
              <span style={{ fontSize: '0.68rem', fontWeight: 600, color: profileOpen ? D.gold : D.muted, lineHeight: 1 }}>Me</span>
              <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke={profileOpen ? D.gold : D.muted} strokeWidth="2"
                style={{ transform: profileOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}>
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </div>
          </div>

          {profileOpen && (
            <div style={{
              position: 'absolute', top: '54px', right: 0, width: '210px',
              backgroundColor: D.black2, border: `1px solid ${D.border}`,
              borderRadius: '12px', boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
              padding: '8px 0', overflow: 'hidden', zIndex: 1000,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 14px', borderBottom: `1px solid ${D.border}`, marginBottom: '4px' }}>
                {profilePic ? (
                  <img src={profilePic} alt="Profile" style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }} />
                ) : (
                  <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: 'rgba(201,168,76,0.1)', color: D.gold, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '1.1rem', flexShrink: 0 }}>
                    {displayName.charAt(0).toUpperCase()}
                  </div>
                )}
                <div style={{ overflow: 'hidden' }}>
                  <div style={{ fontSize: '0.85rem', fontWeight: 700, color: D.white, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{displayName}</div>
                  <div style={{ fontSize: '0.65rem', color: D.muted, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.email}</div>
                </div>
              </div>

              {[
                { label: 'Dashboard',  view: 'profile'  },
                { label: 'Settings',   view: 'settings' },
              ].map((item, i) => (
                <div key={i}
                  onClick={() => go(item.view)}
                  style={{ padding: '8px 16px', fontSize: '0.85rem', color: D.white, cursor: 'pointer', transition: 'background-color 0.15s' }}
                  onMouseEnter={e => e.currentTarget.style.backgroundColor = D.black3}
                  onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                  {item.label}
                </div>
              ))}

              <div style={{ height: '1px', backgroundColor: D.border, margin: '4px 0' }} />
              <div
                onClick={() => { handleLogout(); setProfileOpen(false); }}
                style={{ padding: '8px 16px', fontSize: '0.85rem', color: '#dc3545', cursor: 'pointer', fontWeight: 600, transition: 'background-color 0.15s' }}
                onMouseEnter={e => e.currentTarget.style.backgroundColor = 'rgba(220,53,69,0.08)'}
                onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
              >
                Log Out
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default AdminNavBar;
