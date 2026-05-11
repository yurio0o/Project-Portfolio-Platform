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

function NavBar2({ user, setCurrentView, handleLogout, lightMode = false }) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [userData, setUserData] = useState(user);
  const dropdownRef = useRef(null);
  const D = getTheme(lightMode);

  // --- DYNAMIC USER DATA & PPF EXTRACTION ---
  const fetchUserData = () => {
    if (!user?.email) return;
    const existingUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
    
    // Bulletproof case-insensitive matching to ensure we grab the updated profile
    const matchedUser = existingUsers.find(
      u => u.email?.toLowerCase() === user.email.toLowerCase()
    );
    setUserData(matchedUser || user);
  };

  // Actively poll/listen for changes so PPF updates reflect instantly
  useEffect(() => {
    fetchUserData();
    
    const handleStorageChange = () => fetchUserData();
    window.addEventListener('storage', handleStorageChange);
    
    // Quick interval check to instantly catch uploads triggered in the same browser tab
    const interval = setInterval(() => fetchUserData(), 1500);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, [user]);

  const displayName = userData?.firstName 
    ? `${userData.firstName} ${userData.lastName}` 
    : (userData?.companyName || userData?.name || userData?.email?.split('@')[0] || 'User');

  // 🟢 AGGRESSIVELY TARGET THE NESTED PROFILE PICTURE KEY
 const profilePic = userData?.profileData?.profilePic || 
                   userData?.profilePicture || 
                   userData?.profilePic || 
                   userData?.avatar || 
                   userData?.image || 
                   userData?.logo ||              // 👈 Added: Flat company logo
                   userData?.companyLogo ||       // 👈 Added: Alternative logo key
                   userData?.companyData?.logo || // 👈 Added: Nested company logo
                   null;
  // --- BADGE COUNTS CALCULATIONS ---
  const [unreadNotifs, setUnreadNotifs] = useState(0);
  const [unreadMessages, setUnreadMessages] = useState(0);

  useEffect(() => {
    if (!user) return;
    const updateBadges = () => {
      const all = JSON.parse(localStorage.getItem('guc_notifications')) || [];
      
      const msgCount = all.filter(n => n.role === user.role && n.type === 'Message' && (!n.isRead && !n.read)).length;
      setUnreadMessages(msgCount);

      const prefs = JSON.parse(localStorage.getItem('guc_notif_prefs')) || {};
      const myPrefs = prefs[user.email] || {};
      if (myPrefs.allEnabled === false) {
        setUnreadNotifs(0);
      } else {
        const typePrefs = myPrefs.types || {};
        const notifCount = all.filter(n => 
          n.role === user.role && (!n.isRead && !n.read) && n.type !== 'Message' && typePrefs[n.type] !== false
        ).length;
        setUnreadNotifs(notifCount);
      }
    };

    updateBadges();
    const badgeInterval = setInterval(updateBadges, 2000);
    return () => clearInterval(badgeInterval);
  }, [user]);

  // Close dropdown if clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!user) return null;

  return (
    <header style={{
      position: 'sticky', top: 0, left: 0, right: 0, height: '64px',
      backgroundColor: D.black2, borderBottom: `1px solid ${D.border}`,
      display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center',
      padding: '0 32px', boxSizing: 'border-box', zIndex: 990,
      fontFamily: D.fontBody
    }}>
      {/* 🟢 1. LEFT COLUMN: Add your brand title right here */}
    <div style={{ display: 'flex', alignItems: 'center' }}>
      <h1 
        style={{ 
          margin: 0, 
          fontFamily: "'Lora', Georgia, serif", // Matches your Display font theme
          fontSize: '1.1rem', 
          fontWeight: 700, 
          color: '#C9A84C', // Standard theme Gold
          letterSpacing: '0.03em',
          cursor: 'pointer' 
        }}
        onClick={() => setCurrentView('public-search')} // Optional: Clicking logo takes them home
      >
        GUC Portfolio
      </h1>
    </div>

      {/* Center Column: Perfectly Centered Welcome Greeting */}
      <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', justifyContent: 'center' }}>
        <span style={{ fontSize: '1.1rem', color: D.muted, fontWeight: 500 }}>Welcome,</span>
        <span style={{ fontSize: '1.25rem', color: D.gold, fontWeight: 700, letterSpacing: '-0.01em' }}>{displayName}</span>
      </div>

      {/* Right Column: Stacked actions perfectly aligned */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '22px', justifyContent: 'flex-end', height: '100%' }}>
        
        {/* Messages Action */}
        <div 
          onClick={() => setCurrentView('messages')} 
          style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '3px', cursor: 'pointer', color: D.muted, transition: 'color 0.2s', height: '44px' }}
          onMouseEnter={e => e.currentTarget.style.color = D.gold}
          onMouseLeave={e => e.currentTarget.style.color = D.muted}
          title="Messages"
        >
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
            </svg>
            {unreadMessages > 0 && (
              <span style={{ 
                position: 'absolute', top: '-5px', right: '-7px', 
                backgroundColor: '#dc3545', color: 'white', fontSize: '0.6rem', 
                padding: '1px 4px', borderRadius: '10px', fontWeight: 'bold',
                lineHeight: 1, display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                {unreadMessages > 9 ? '9+' : unreadMessages}
              </span>
            )}
          </div>
          <span style={{ fontSize: '0.68rem', fontWeight: 600, lineHeight: 1 }}>Messages</span>
        </div>

        {/* Notifications Action */}
        <div 
          onClick={() => setCurrentView('notifications')} 
          style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '3px', cursor: 'pointer', color: D.muted, transition: 'color 0.2s', height: '44px' }}
          onMouseEnter={e => e.currentTarget.style.color = D.gold}
          onMouseLeave={e => e.currentTarget.style.color = D.muted}
          title="Notifications"
        >
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 0 1-3.46 0" />
            </svg>
            {unreadNotifs > 0 && (
              <span style={{ 
                position: 'absolute', top: '-5px', right: '-7px', 
                backgroundColor: '#dc3545', color: 'white', fontSize: '0.6rem', 
                padding: '1px 4px', borderRadius: '10px', fontWeight: 'bold',
                lineHeight: 1, display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                {unreadNotifs > 9 ? '9+' : unreadNotifs}
              </span>
            )}
          </div>
          <span style={{ fontSize: '0.68rem', fontWeight: 600, lineHeight: 1 }}>Notifications</span>
        </div>

        <div style={{ height: '26px', width: '1px', backgroundColor: D.border }} />

        {/* Profile Dropdown Container */}
        <div ref={dropdownRef} style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
          
          {/* Trigger centered exactly like the icon buttons */}
          <div 
            onClick={() => setDropdownOpen(!dropdownOpen)}
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '3px', cursor: 'pointer', height: '44px' }}
            title="Profile Options"
          >
            {profilePic ? (
              <img 
                src={profilePic} 
                alt="Profile" 
                style={{ width: '28px', height: '28px', borderRadius: '50%', objectFit: 'cover', border: `1px solid ${D.gold}` }} 
              />
            ) : (
              <div style={{ width: '28px', height: '28px', borderRadius: '50%', backgroundColor: 'rgba(201,168,76,0.1)', color: D.gold, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.8rem', border: `1px solid ${D.gold}`, boxSizing: 'border-box' }}>
                {displayName.charAt(0).toUpperCase()}
              </div>
            )}
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
              <span style={{ fontSize: '0.68rem', fontWeight: 600, color: dropdownOpen ? D.gold : D.muted, lineHeight: 1 }}>Me</span>
              <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke={dropdownOpen ? D.gold : D.muted} strokeWidth="2" style={{ transform: dropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }}>
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </div>
          </div>

          {/* Dropdown Menu */}
          {dropdownOpen && (
            <div style={{
              position: 'absolute', top: '54px', right: 0, width: '210px',
              backgroundColor: D.black2, border: `1px solid ${D.border}`,
              borderRadius: '12px', boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
              padding: '8px 0', overflow: 'hidden', zIndex: 1000
            }}>
              {/* Dropdown Header */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 14px', borderBottom: `1px solid ${D.border}`, marginBottom: '4px' }}>
                {profilePic ? (
                  <img 
                    src={profilePic} 
                    alt="Profile" 
                    style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }} 
                  />
                ) : (
                  <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: 'rgba(201,168,76,0.1)', color: D.gold, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '1.1rem', flexShrink: 0 }}>
                    {displayName.charAt(0).toUpperCase()}
                  </div>
                )}
                <div style={{ overflow: 'hidden' }}>
                  <div style={{ fontSize: '0.85rem', fontWeight: 700, color: D.white, whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>{displayName}</div>
                  <div style={{ fontSize: '0.65rem', color: D.muted, whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>{user?.email}</div>
                </div>
              </div>

              {[
                { label: 'My Profile', view: 'profile' },
                { label: 'Saved Items', view: 'saved-items' ,hideFor: 'Course Instructor' },
                { label: 'Settings', view: 'settings'  }
                 
              ]
              .filter(item => item.hideFor !== user?.role)
              .map((item, i) => (
                <div
                  key={i}
                  onClick={() => { setCurrentView(item.view); setDropdownOpen(false); }}
                  style={{ padding: '8px 16px', fontSize: '0.85rem', color: D.white, cursor: 'pointer', transition: 'background-color 0.15s' }}
                  onMouseEnter={e => e.currentTarget.style.backgroundColor = D.black3}
                  onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                  {item.label}
                </div>
              ))}
              <div style={{ height: '1px', backgroundColor: D.border, margin: '4px 0' }} />
              <div
                onClick={() => { handleLogout(); setDropdownOpen(false); }}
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

export default NavBar2;