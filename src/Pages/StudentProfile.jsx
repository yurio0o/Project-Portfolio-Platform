import React, { useState, useEffect } from 'react';

function StudentProfile({ user, onLogout, setCurrentView }) {
  const [profile, setProfile] = useState({
    studentId: '',
    faculty: '',
    major: '',
    skills: '',
    linkedin: '',
    status: 'Active'
  });

  const [isEditing, setIsEditing] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [error, setError] = useState('');
  const [isConfirmDeleteOpen, setIsConfirmDeleteOpen] = useState(false);
  const [notifRefresh, setNotifRefresh] = useState(0);

  // ── Design tokens ──
  const D = {
    black: '#0C0C0C', black2: '#141414', black3: '#1C1C1C',
    border: '#303030', gold: '#C9A84C',
    white: '#F9F6EE', muted: '#888070', muted2: '#5A554A',
    green: '#4CAF76', red: '#D94F4F',
    fontDisplay: "'Lora', Georgia, serif",
    fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
    radius: '22px', radiusLg: '28px',
  };

  useEffect(() => {
    if (user && user.email) {
      const existingUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
      const currentUser = existingUsers.find(u => u.email === user.email);
      if (currentUser && currentUser.profileData) {
        setProfile(currentUser.profileData);
      }
    }
  }, [user]);

  const handleChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
    setError('');
  };

  const saveProfile = () => {
    if (profile.studentId && !/^\d{1,2}-\d+$/.test(profile.studentId)) {
      setError('Invalid GUC ID format. Expected format: 61-1234 (digits-dash-digits).');
      return;
    }
    if (profile.linkedin && !profile.linkedin.match(/^(https?:\/\/)?(www\.)?linkedin\.com\/.+/i)) {
      setError('Please enter a valid LinkedIn URL (e.g. linkedin.com/in/username)');
      return;
    }

    const existingUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
    const updatedUsers = existingUsers.map(u =>
      u.email === user.email ? { ...u, profileData: profile } : u
    );
    localStorage.setItem('guc_users', JSON.stringify(updatedUsers));
    setError('');
    setIsEditing(false);
    setSuccessMessage('Profile permanently saved!');
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  const executeDelete = () => {
    const clearedProfile = {
      studentId: '',
      faculty: '',
      major: '',
      skills: '',
      linkedin: '',
      status: 'Inactive'
    };
    const existingUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
    const updatedUsers = existingUsers.map(u =>
      u.email === user.email ? { ...u, profileData: clearedProfile } : u
    );
    localStorage.setItem('guc_users', JSON.stringify(updatedUsers));
    setProfile(clearedProfile);
    setIsEditing(false);
    setIsConfirmDeleteOpen(false);
    setSuccessMessage('Portfolio information wiped.');
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  const removePic = () => {
    const updatedProfile = { ...profile, profilePic: null };
    setProfile(updatedProfile);
    const existingUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
    const updatedUsers = existingUsers.map(u =>
      u.email === user.email ? { ...u, profileData: updatedProfile } : u
    );
    localStorage.setItem('guc_users', JSON.stringify(updatedUsers));
  };

  const markAllRead = () => {
    const existingUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
    const updatedUsers = existingUsers.map(u =>
      u.email === user.email ? { ...u, notifications: (u.notifications || []).map(n => ({ ...n, isRead: true })) } : u
    );
    localStorage.setItem('guc_users', JSON.stringify(updatedUsers));
    setNotifRefresh(k => k + 1);
  };

  const displayEmail = user?.email || 'student@guc.edu.eg';
  const existingUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
  const currentUserData = existingUsers.find(u => u.email === user?.email);
  const displayName = currentUserData?.firstName && currentUserData?.lastName
    ? `${currentUserData.firstName} ${currentUserData.lastName}`
    : displayEmail.split('@')[0].split('.').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');

  // REQ 89 + 90: fresh read so notifRefresh triggers re-computation
  const _freshUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
  const _freshMe = _freshUsers.find(u => u.email === user?.email);
  const unreadNotifications = (_freshMe?.notifications || []).filter(n => !n.isRead);
  const myApplications = _freshMe?.applications || [];
  const _allInternships = JSON.parse(localStorage.getItem('guc_internships')) || [];
  const completedInternships = myApplications
    .filter(app => app.status === 'Accepted')
    .map(app => {
      const internship = _allInternships.find(i => i.id === app.internshipId);
      return internship?.isCompleted ? { title: app.title, companyName: app.companyName, duration: internship.duration } : null;
    })
    .filter(Boolean);

  const inputStyle = {
    width: '100%', padding: '12px 15px', borderRadius: D.radius,
    border: `1px solid ${D.border}`, backgroundColor: D.black3,
    color: D.white, fontFamily: D.fontBody, fontSize: '0.88rem',
    outline: 'none', boxSizing: 'border-box',
  };
  const labelStyle = {
    display: 'block', marginBottom: '6px', fontSize: '0.72rem',
    fontWeight: 700, color: D.muted, letterSpacing: '0.05em', textTransform: 'uppercase',
  };

  return (
    <div style={{ padding: '40px 20px', display: 'flex', justifyContent: 'center', fontFamily: D.fontBody }}>

      <div style={{
        backgroundColor: D.black2,
        borderRadius: D.radiusLg,
        padding: '40px',
        width: '100%',
        maxWidth: '550px',
        boxShadow: '0 8px 32px rgba(0,0,0,0.35)',
        border: `1px solid ${D.border}`,
        borderTop: `3px solid ${D.gold}`,
        textAlign: 'left',
        boxSizing: 'border-box',
      }}>

        {/* Header: avatar + name */}
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '20px', marginBottom: '30px', borderBottom: `1px solid ${D.border}`, paddingBottom: '20px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div
              style={{ position: 'relative', width: '70px', height: '70px', cursor: 'pointer' }}
              onClick={() => document.getElementById('avatarInput').click()}
              onMouseEnter={e => e.currentTarget.querySelector('.overlay').style.opacity = '1'}
              onMouseLeave={e => e.currentTarget.querySelector('.overlay').style.opacity = '0'}
            >
              {profile.profilePic ? (
                <img src={profile.profilePic} alt="Profile" style={{ width: '70px', height: '70px', borderRadius: '50%', objectFit: 'cover', border: `2px solid ${D.border}` }} />
              ) : (
                <div style={{ width: '70px', height: '70px', borderRadius: '50%', backgroundColor: D.black3, border: `2px solid ${D.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: D.gold }}>
                  <svg width="35" height="35" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                    <circle cx="12" cy="7" r="4"></circle>
                  </svg>
                </div>
              )}
              <div className="overlay" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', borderRadius: '50%', backgroundColor: 'rgba(0,0,0,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0, transition: 'opacity 0.2s' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path>
                  <circle cx="12" cy="13" r="4"></circle>
                </svg>
              </div>
              <input id="avatarInput" type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => {
                const file = e.target.files[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onloadend = () => {
                  const updatedProfile = { ...profile, profilePic: reader.result };
                  setProfile(updatedProfile);
                  const existingUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
                  const updatedUsers = existingUsers.map(u => u.email === user.email ? { ...u, profileData: updatedProfile } : u);
                  localStorage.setItem('guc_users', JSON.stringify(updatedUsers));
                };
                reader.readAsDataURL(file);
              }} />
            </div>
            {profile.profilePic && (
              <span onClick={removePic} style={{ fontSize: '11px', color: D.red, cursor: 'pointer', textDecoration: 'underline', marginTop: '6px' }}>
                Remove photo
              </span>
            )}
          </div>

          <div style={{ paddingTop: '8px' }}>
            <h2 style={{ margin: '0 0 4px 0', fontFamily: D.fontDisplay, color: D.white, fontSize: '1.35rem', fontWeight: 700 }}>{displayName}</h2>
            <p style={{ margin: 0, color: D.muted, fontSize: '0.85em' }}>Student Portfolio · {displayEmail}</p>
          </div>
        </div>

        {/* Alerts */}
        {successMessage && (
          <div style={{ backgroundColor: 'rgba(76,175,118,0.1)', border: '1px solid rgba(76,175,118,0.3)', color: D.green, padding: '12px', borderRadius: D.radius, marginBottom: '20px', textAlign: 'center', fontWeight: 600, fontSize: '0.88rem' }}>
            {successMessage}
          </div>
        )}
        {error && (
          <div style={{ backgroundColor: 'rgba(217,79,79,0.1)', border: '1px solid rgba(217,79,79,0.3)', color: D.red, padding: '12px', borderRadius: D.radius, marginBottom: '20px', textAlign: 'center', fontWeight: 600, fontSize: '0.88rem' }}>
            {error}
          </div>
        )}

        {isEditing ? (
          /* ── Edit Mode ── */
          <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <div style={{ display: 'flex', gap: '12px' }}>
              <div style={{ flex: 1 }}>
                <label style={labelStyle}>GUC ID</label>
                <input type="text" name="studentId" value={profile.studentId} onChange={handleChange} placeholder="e.g. 61-9282" style={inputStyle} />
              </div>
              <div style={{ flex: 1 }}>
                <label style={labelStyle}>Status</label>
                <select name="status" value={profile.status} onChange={handleChange} style={{ ...inputStyle, cursor: 'pointer', appearance: 'none' }}>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
            </div>
            <div>
              <label style={labelStyle}>Faculty</label>
              <input type="text" name="faculty" value={profile.faculty} onChange={handleChange} placeholder="e.g. Engineering" style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Major</label>
              <input type="text" name="major" value={profile.major} onChange={handleChange} placeholder="e.g. Computer Science" style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Top Skills</label>
              <input type="text" name="skills" value={profile.skills} onChange={handleChange} placeholder="e.g. Java, React, SQL" style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>LinkedIn URL (Acts as CV)</label>
              <input type="text" name="linkedin" value={profile.linkedin} onChange={handleChange} placeholder="linkedin.com/in/username" style={inputStyle} />
            </div>
            <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
              <button
                onClick={saveProfile}
                style={{ flex: 1, padding: '12px', backgroundColor: D.gold, color: D.black, border: 'none', borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody, fontSize: '0.88rem' }}
              >
                Save Changes
              </button>
              <button
                onClick={() => { setIsEditing(false); setError(''); }}
                style={{ flex: 1, padding: '12px', backgroundColor: 'transparent', color: D.white, border: `1px solid ${D.border}`, borderRadius: D.radius, cursor: 'pointer', fontWeight: 500, fontFamily: D.fontBody, fontSize: '0.88rem' }}
              >
                Cancel
              </button>
            </div>
            <button
              onClick={() => setIsConfirmDeleteOpen(true)}
              style={{ width: '100%', padding: '12px', backgroundColor: 'transparent', color: D.red, border: `1px solid ${D.red}`, borderRadius: D.radius, cursor: 'pointer', marginTop: '4px', fontWeight: 700, fontFamily: D.fontBody, fontSize: '0.88rem' }}
            >
              Remove Portfolio Data
            </button>
          </div>
        ) : (
          /* ── View Mode ── */
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>

            {/* Profile fields */}
            {[
              { label: 'Status', value: null, isStatus: true },
              { label: 'GUC ID', value: profile.studentId || 'Not specified', mono: true },
              { label: 'Faculty', value: profile.faculty || 'Not specified' },
              { label: 'Major', value: profile.major || 'Not specified' },
              { label: 'Skills', value: profile.skills || 'Not specified' },
            ].map((row, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 0', borderBottom: `1px dashed ${D.border}` }}>
                <span style={{ color: D.muted, fontWeight: 600, fontSize: '0.85rem' }}>{row.label}</span>
                {row.isStatus ? (
                  <span style={{
                    fontWeight: 700, fontSize: '0.78em', padding: '4px 12px', borderRadius: '12px',
                    backgroundColor: profile.status === 'Active' ? 'rgba(76,175,118,0.15)' : 'rgba(217,79,79,0.15)',
                    color: profile.status === 'Active' ? D.green : D.red
                  }}>
                    {profile.status || 'Unknown'}
                  </span>
                ) : (
                  <span style={{ color: row.value && !row.value.startsWith('Not') ? D.white : D.muted2, fontFamily: row.mono ? 'monospace' : D.fontBody, fontSize: row.mono ? '1em' : '0.88rem', textAlign: 'right', maxWidth: '60%' }}>
                    {row.value}
                  </span>
                )}
              </div>
            ))}

            {/* LinkedIn */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 0', borderBottom: `1px dashed ${D.border}` }}>
              <span style={{ color: D.muted, fontWeight: 600, fontSize: '0.85rem' }}>LinkedIn (CV)</span>
              {profile.linkedin ? (
                <a href={profile.linkedin.startsWith('http') ? profile.linkedin : `https://${profile.linkedin}`} target="_blank" rel="noreferrer" style={{ color: D.gold, textDecoration: 'none', fontSize: '0.85rem', maxWidth: '60%', wordBreak: 'break-all', textAlign: 'right' }}>
                  {profile.linkedin}
                </a>
              ) : (
                <span style={{ color: D.muted2, fontSize: '0.85rem' }}>Not provided</span>
              )}
            </div>

            {/* Quick action buttons */}
            <button
              onClick={() => setCurrentView('student-projects')}
              style={{ marginTop: '24px', padding: '12px', backgroundColor: 'transparent', color: D.gold, border: `1px solid rgba(201,168,76,0.4)`, borderRadius: D.radius, cursor: 'pointer', fontWeight: 600, fontFamily: D.fontBody, fontSize: '0.88rem', transition: 'all 0.2s' }}
              onMouseEnter={e => { e.currentTarget.style.backgroundColor = 'rgba(201,168,76,0.08)'; e.currentTarget.style.borderColor = D.gold; }}
              onMouseLeave={e => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.borderColor = 'rgba(201,168,76,0.4)'; }}
            >
              My Projects
            </button>

            <button
              onClick={() => setCurrentView('my-invitations')}
              style={{ marginTop: '10px', padding: '12px', backgroundColor: 'transparent', color: D.muted, border: `1px solid ${D.border}`, borderRadius: D.radius, cursor: 'pointer', fontWeight: 600, fontFamily: D.fontBody, fontSize: '0.88rem', transition: 'all 0.2s' }}
              onMouseEnter={e => { e.currentTarget.style.color = D.white; e.currentTarget.style.borderColor = D.muted; }}
              onMouseLeave={e => { e.currentTarget.style.color = D.muted; e.currentTarget.style.borderColor = D.border; }}
            >
              My Invitations
            </button>

            {/* Browse Internships */}
            <div
              onClick={() => setCurrentView('search-internships')}
              style={{
                marginTop: '12px',
                padding: '16px 20px',
                backgroundColor: D.black3,
                border: `1px solid ${D.border}`,
                borderRadius: D.radius,
                cursor: 'pointer',
                transition: 'all 0.2s',
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
              }}
              onMouseEnter={e => { e.currentTarget.style.backgroundColor = '#222'; e.currentTarget.style.borderColor = D.gold; }}
              onMouseLeave={e => { e.currentTarget.style.backgroundColor = D.black3; e.currentTarget.style.borderColor = D.border; }}
            >
              <div style={{ fontSize: '24px' }}>🔍</div>
              <div>
                <div style={{ fontWeight: 600, color: D.white, fontSize: '0.95rem' }}>Browse Internships</div>
                <div style={{ fontSize: '0.82rem', color: D.muted }}>Find opportunities from companies</div>
              </div>
            </div>

            {/* Notifications */}
            {unreadNotifications.length > 0 && (
              <div style={{ marginTop: '16px', padding: '16px', backgroundColor: 'rgba(201,168,76,0.06)', border: '1px solid rgba(201,168,76,0.2)', borderRadius: D.radius }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <span style={{ fontWeight: 700, color: D.gold, fontSize: '0.88rem' }}>🔔 Notifications ({unreadNotifications.length})</span>
                  <button onClick={markAllRead} style={{ background: 'none', border: 'none', color: D.gold, cursor: 'pointer', fontSize: '0.78rem', fontWeight: 600, fontFamily: D.fontBody }}>Mark all read</button>
                </div>
                {unreadNotifications.slice(0, 3).map(n => (
                  <div key={n.id} style={{ padding: '8px 0', borderBottom: `1px solid rgba(201,168,76,0.15)`, fontSize: '0.85rem', color: D.white, lineHeight: '1.4' }}>
                    {n.message}
                    <div style={{ fontSize: '0.78rem', color: D.muted, marginTop: '2px' }}>{new Date(n.date).toLocaleDateString()}</div>
                  </div>
                ))}
              </div>
            )}

            {/* Completed Internships */}
            {completedInternships.length > 0 && (
              <div style={{ marginTop: '16px', padding: '16px', backgroundColor: 'rgba(76,175,118,0.06)', border: '1px solid rgba(76,175,118,0.2)', borderRadius: D.radius }}>
                <div style={{ fontWeight: 700, color: D.green, fontSize: '0.88rem', marginBottom: '10px' }}>✓ Completed Internships</div>
                {completedInternships.map((item, i) => (
                  <div key={i} style={{ padding: '8px 0', borderBottom: i < completedInternships.length - 1 ? `1px solid rgba(76,175,118,0.15)` : 'none' }}>
                    <div style={{ fontWeight: 600, color: D.white, fontSize: '0.9rem' }}>{item.title}</div>
                    <div style={{ color: D.muted, fontSize: '0.82rem' }}>{item.companyName}{item.duration ? ` · ${item.duration}` : ''}</div>
                  </div>
                ))}
              </div>
            )}

            {/* Edit button */}
            <button
              onClick={() => setIsEditing(true)}
              style={{ marginTop: '20px', padding: '12px', backgroundColor: D.gold, color: D.black, border: 'none', borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody, fontSize: '0.88rem' }}
            >
              Edit Portfolio
            </button>
          </div>
        )}

        {/* Logout */}
        <div style={{ marginTop: '40px', paddingTop: '20px', borderTop: `1px solid ${D.border}` }}>
          <button
            onClick={onLogout}
            style={{ width: '100%', padding: '12px', backgroundColor: 'transparent', color: D.red, border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: '0.95rem', fontFamily: D.fontBody }}
          >
            Log Out
          </button>
        </div>
      </div>

      {/* ── Delete Confirmation Modal ── */}
      {isConfirmDeleteOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ backgroundColor: D.black2, border: `1px solid ${D.border}`, padding: '32px', borderRadius: D.radiusLg, width: '90%', maxWidth: '400px', boxShadow: '0 20px 60px rgba(0,0,0,0.5)', textAlign: 'center' }}>
            <div style={{ width: '60px', height: '60px', borderRadius: '50%', backgroundColor: 'rgba(217,79,79,0.1)', border: '1px solid rgba(217,79,79,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: D.red, margin: '0 auto 20px' }}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 6h18"></path>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                <line x1="10" y1="11" x2="10" y2="17"></line>
                <line x1="14" y1="11" x2="14" y2="17"></line>
              </svg>
            </div>
            <h3 style={{ marginTop: 0, marginBottom: '10px', fontFamily: D.fontDisplay, color: D.white, fontWeight: 700 }}>Remove Portfolio Data?</h3>
            <p style={{ color: D.muted, marginBottom: '28px', fontSize: '0.9rem', lineHeight: '1.6' }}>
              Are you sure you want to completely remove your portfolio information? This action cannot be undone.
            </p>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={() => setIsConfirmDeleteOpen(false)}
                style={{ flex: 1, padding: '12px', border: `1px solid ${D.border}`, backgroundColor: 'transparent', color: D.white, borderRadius: D.radius, cursor: 'pointer', fontWeight: 600, fontFamily: D.fontBody, fontSize: '0.88rem' }}
              >
                Cancel
              </button>
              <button
                onClick={executeDelete}
                style={{ flex: 1, padding: '12px', border: 'none', backgroundColor: D.red, color: D.white, borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody, fontSize: '0.88rem' }}
              >
                Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default StudentProfile;
