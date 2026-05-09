import React, { useState, useEffect } from 'react';

function StudentProfile({ user, onLogout, setCurrentView, lightMode = false }) {
  const [profile, setProfile] = useState({
    studentId: '',
    faculty: '',
    major: '',
    skills: '',
    linkedin: '',
    status: 'Active'
  });

  const [isEditing] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [error, setError] = useState('');
  const [isConfirmDeleteOpen, setIsConfirmDeleteOpen] = useState(false);
  const [notifRefresh, setNotifRefresh] = useState(0);

  // ── Design tokens ──
  const D = lightMode ? {
    black: '#F7F4ED', black2: '#FFFFFF', black3: '#EFF0E8',
    border: '#DEDAD0', gold: '#A67C1E',
    white: '#1A1714', muted: '#6E6659', muted2: '#ABA498',
    green: '#1A6B3C', red: '#B91C1C',
    fontDisplay: "'Lora', Georgia, serif",
    fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
    radius: '22px', radiusLg: '28px',
  } : {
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

const [editingField, setEditingField] = useState(null);
  const [draftValue, setDraftValue] = useState('');

  const startEdit = (field, value) => { setEditingField(field); setDraftValue(value || ''); setError(''); };
  const cancelEdit = () => { setEditingField(null); setDraftValue(''); setError(''); };
  const saveField = () => {
    if (editingField === 'studentId' && draftValue && !/^\d{1,2}-\d+$/.test(draftValue)) {
      setError('Invalid GUC ID format. Expected format: 61-1234 (digits-dash-digits).');
      return;
    }
    if (editingField === 'linkedin' && draftValue && !draftValue.match(/^(https?:\/\/)?(www\.)?linkedin\.com\/.+/i)) {
      setError('Please enter a valid LinkedIn URL (e.g. linkedin.com/in/username)');
      return;
    }
    const updated = { ...profile, [editingField]: draftValue };
    setProfile(updated);
    const existingUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
    const updatedUsers = existingUsers.map(u => u.email === user.email ? { ...u, profileData: updated } : u);
    localStorage.setItem('guc_users', JSON.stringify(updatedUsers));
    setEditingField(null);
    setDraftValue('');
    setError('');
    setSuccessMessage('Saved.');
    setTimeout(() => setSuccessMessage(''), 2000);
  };

  const PencilIcon = () => (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  );

  const rowStyle = { display: 'flex', alignItems: 'flex-start', gap: '20px', padding: '16px 0', borderBottom: `1px solid ${D.border}` };
  const rowLabelStyle = { display: 'flex', alignItems: 'center', gap: '10px', width: '180px', flexShrink: 0, color: D.muted, fontSize: '0.88rem', fontWeight: 600 };
  const pencilBtnStyle = { background: 'none', border: 'none', cursor: 'pointer', color: D.muted, padding: '4px 6px', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, lineHeight: 1, transition: 'color 0.15s' };

  const saveCancelRow = () => (
    <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
      <button onClick={cancelEdit} style={{ padding: '6px 14px', borderRadius: D.radius, cursor: 'pointer', fontFamily: D.fontBody, fontSize: '0.82rem', fontWeight: 600, border: `1px solid ${D.border}`, backgroundColor: 'transparent', color: D.muted }}>Cancel</button>
      <button onClick={saveField} style={{ padding: '6px 16px', borderRadius: D.radius, cursor: 'pointer', fontFamily: D.fontBody, fontSize: '0.82rem', fontWeight: 700, border: 'none', backgroundColor: D.gold, color: '#0C0C0C' }}>Save</button>
    </div>
  );

  return (
    <div style={{ backgroundColor: D.black, minHeight: '100vh', fontFamily: D.fontBody }}>
      {/* ── BANNER ── */}
     <div style={{ position: 'relative', width: '100%', height: '210px', backgroundColor: lightMode ? '#E8E4DC' : '#1C1C1C', borderBottom: `1px solid ${D.border}` }} />{/* ── CONTENT ── */}
      <div style={{ maxWidth: '900px', margin: '0 auto', padding: '0 40px 80px' }}>
        {/* ── PROFILE HEADER ROW ── */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start' }}>
            <div style={{ position: 'relative', marginTop: '-44px' }}>
              <div
               style={{ position: 'relative', width: '88px', height: '88px', cursor: 'pointer', borderRadius: '18px', border: `3px solid ${lightMode ? '#F7F4ED' : '#0C0C0C'}` }}onClick={() => document.getElementById('avatarInput').click()}
                onMouseEnter={e => e.currentTarget.querySelector('.avatar-ov').style.opacity = '1'}
                onMouseLeave={e => e.currentTarget.querySelector('.avatar-ov').style.opacity = '0'}
              >
                {profile.profilePic ? (
                  <img src={profile.profilePic} alt="Avatar" style={{ width: '100%', height: '100%', borderRadius: '15px', objectFit: 'cover', display: 'block' }} />
                ) : (
                  <div style={{ width: '100%', height: '100%', borderRadius: '15px', backgroundColor: 'rgba(201,168,76,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: D.gold }}>
                    <svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                      <circle cx="12" cy="7" r="4"></circle>
                    </svg>
                  </div>
                )}
                <div className="avatar-ov" style={{ position: 'absolute', inset: 0, borderRadius: '15px', backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0, transition: 'opacity 0.2s' }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path><circle cx="12" cy="13" r="4"></circle></svg>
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
                <span onClick={removePic} style={{ display: 'block', marginTop: '5px', fontSize: '0.72rem', color: D.red, cursor: 'pointer', textDecoration: 'underline', textAlign: 'center' }}>
                  Remove
                </span>
              )}
            </div>
          </div>
          <button onClick={onLogout} style={{ marginTop: '16px', background: 'none', border: 'none', color: D.muted, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody, fontSize: '0.85rem' }} onMouseEnter={e => e.currentTarget.style.color = D.white} onMouseLeave={e => e.currentTarget.style.color = D.muted}>Log Out</button>
        </div>

        {/* ── NAME + EMAIL ── */}
        <div style={{ marginTop: '18px' }}>
          <h1 style={{ margin: 0, fontFamily: D.fontDisplay, fontWeight: 700, fontSize: '1.75rem', color: D.white }}>
            {displayName}
          </h1>
          <p style={{ margin: '6px 0 0', color: D.muted, fontSize: '0.9rem' }}>{displayEmail}</p>
          <span style={{ display: 'inline-flex', alignItems: 'center', marginTop: '10px', backgroundColor: profile.status === 'Active' ? 'rgba(76,175,118,0.1)' : 'rgba(217,79,79,0.1)', color: profile.status === 'Active' ? D.green : D.red, padding: '5px 12px', borderRadius: '20px', fontSize: '0.82rem', fontWeight: 700, border: `1px solid ${profile.status === 'Active' ? 'rgba(76,175,118,0.2)' : 'rgba(217,79,79,0.2)'}` }}>
            {profile.status || 'Unknown'}
          </span>
        </div>

        {/* Alerts */}
        {successMessage && (
          <div style={{ marginTop: '16px', padding: '11px 16px', borderRadius: D.radius, backgroundColor: 'rgba(76,175,118,0.1)', border: '1px solid rgba(76,175,118,0.3)', color: D.green, fontWeight: 600, fontSize: '0.88rem' }}>
            {successMessage}
          </div>
        )}
        {error && (
          <div style={{ marginTop: '16px', padding: '11px 16px', borderRadius: D.radius, backgroundColor: 'rgba(217,79,79,0.1)', border: '1px solid rgba(217,79,79,0.3)', color: D.red, fontWeight: 600, fontSize: '0.88rem' }}>
            {error}
          </div>
        )}

        <div style={{ height: '1px', backgroundColor: D.border, margin: '28px 0' }} />

        {/* ── ACADEMIC DETAILS SECTION ── */}
        <section style={{ marginBottom: '32px' }}>
          <h3 style={{ margin: '0 0 4px', fontFamily: D.fontDisplay, fontWeight: 600, fontSize: '1.1rem', color: D.white }}>Academic Details</h3>

          {/* Faculty row */}
          <div style={rowStyle}>
            <div style={rowLabelStyle}>Faculty</div>
            <div style={{ flex: 1 }}>
              {editingField === 'faculty' ? (
                <>
                  <input type="text" value={draftValue} onChange={e => setDraftValue(e.target.value)} placeholder="e.g. Engineering" style={inputStyle} />
                  {saveCancelRow()}
                </>
              ) : (
                <span style={{ color: profile.faculty ? D.white : D.muted2, fontSize: '0.92rem' }}>{profile.faculty || 'Not specified'}</span>
              )}
            </div>
            {editingField !== 'faculty' && (
              <button onClick={() => startEdit('faculty', profile.faculty)} style={pencilBtnStyle} onMouseEnter={e => e.currentTarget.style.color = D.gold} onMouseLeave={e => e.currentTarget.style.color = D.muted}><PencilIcon /></button>
            )}
          </div>

          {/* Major row */}
          <div style={rowStyle}>
            <div style={rowLabelStyle}>Major</div>
            <div style={{ flex: 1 }}>
              {editingField === 'major' ? (
                <>
                  <input type="text" value={draftValue} onChange={e => setDraftValue(e.target.value)} placeholder="e.g. Computer Science" style={inputStyle} />
                  {saveCancelRow()}
                </>
              ) : (
                <span style={{ color: profile.major ? D.white : D.muted2, fontSize: '0.92rem' }}>{profile.major || 'Not specified'}</span>
              )}
            </div>
            {editingField !== 'major' && (
              <button onClick={() => startEdit('major', profile.major)} style={pencilBtnStyle} onMouseEnter={e => e.currentTarget.style.color = D.gold} onMouseLeave={e => e.currentTarget.style.color = D.muted}><PencilIcon /></button>
            )}
          </div>

          {/* GUC ID row */}
          <div style={rowStyle}>
            <div style={rowLabelStyle}>GUC ID</div>
            <div style={{ flex: 1 }}>
              {editingField === 'studentId' ? (
                <>
                  <input type="text" value={draftValue} onChange={e => setDraftValue(e.target.value)} placeholder="e.g. 61-9282" style={inputStyle} />
                  {saveCancelRow()}
                </>
              ) : (
                <span style={{ color: profile.studentId ? D.white : D.muted2, fontSize: '0.92rem', fontFamily: 'monospace' }}>{profile.studentId || 'Not specified'}</span>
              )}
            </div>
            {editingField !== 'studentId' && (
              <button onClick={() => startEdit('studentId', profile.studentId)} style={pencilBtnStyle} onMouseEnter={e => e.currentTarget.style.color = D.gold} onMouseLeave={e => e.currentTarget.style.color = D.muted}><PencilIcon /></button>
            )}
          </div>

          {/* Status row */}
          <div style={{ ...rowStyle, borderBottom: 'none' }}>
            <div style={rowLabelStyle}>Status</div>
            <div style={{ flex: 1 }}>
              {editingField === 'status' ? (
                <>
                  <select value={draftValue} onChange={e => setDraftValue(e.target.value)} style={{ ...inputStyle, cursor: 'pointer', appearance: 'none' }}>
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                  {saveCancelRow()}
                </>
              ) : (
                <span style={{ color: D.white, fontSize: '0.92rem' }}>{profile.status || 'Active'}</span>
              )}
            </div>
            {editingField !== 'status' && (
              <button onClick={() => startEdit('status', profile.status)} style={pencilBtnStyle} onMouseEnter={e => e.currentTarget.style.color = D.gold} onMouseLeave={e => e.currentTarget.style.color = D.muted}><PencilIcon /></button>
            )}
          </div>
        </section>

        <div style={{ height: '1px', backgroundColor: D.border, marginBottom: '28px' }} />

        {/* ── SKILLS & LINKS SECTION ── */}
        <section style={{ marginBottom: '32px' }}>
          <h3 style={{ margin: '0 0 4px', fontFamily: D.fontDisplay, fontWeight: 600, fontSize: '1.1rem', color: D.white }}>Skills & Links</h3>

          {/* Skills row */}
          <div style={rowStyle}>
            <div style={rowLabelStyle}>Top Skills</div>
            <div style={{ flex: 1 }}>
              {editingField === 'skills' ? (
                <>
                  <input type="text" value={draftValue} onChange={e => setDraftValue(e.target.value)} placeholder="e.g. Java, React, SQL" style={inputStyle} />
                  {saveCancelRow()}
                </>
              ) : (
                profile.skills ? (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {profile.skills.split(',').map((s, i) => s.trim() && (
                      <span key={i} style={{ padding: '4px 12px', borderRadius: '12px', backgroundColor: 'rgba(201,168,76,0.12)', border: '1px solid rgba(201,168,76,0.25)', color: D.gold, fontSize: '0.82rem', fontWeight: 600 }}>
                        {s.trim()}
                      </span>
                    ))}
                  </div>
                ) : <span style={{ color: D.muted2, fontSize: '0.92rem' }}>Not specified</span>
              )}
            </div>
            {editingField !== 'skills' && (
              <button onClick={() => startEdit('skills', profile.skills)} style={pencilBtnStyle} onMouseEnter={e => e.currentTarget.style.color = D.gold} onMouseLeave={e => e.currentTarget.style.color = D.muted}><PencilIcon /></button>
            )}
          </div>

          {/* LinkedIn row */}
          <div style={{ ...rowStyle, borderBottom: 'none' }}>
            <div style={rowLabelStyle}>LinkedIn (CV)</div>
            <div style={{ flex: 1 }}>
              {editingField === 'linkedin' ? (
                <>
                  <input type="text" value={draftValue} onChange={e => setDraftValue(e.target.value)} placeholder="linkedin.com/in/username" style={inputStyle} />
                  {saveCancelRow()}
                </>
              ) : (
                profile.linkedin ? (
                  <a href={profile.linkedin.startsWith('http') ? profile.linkedin : `https://${profile.linkedin}`} target="_blank" rel="noreferrer" style={{ color: D.gold, textDecoration: 'none', fontSize: '0.92rem', wordBreak: 'break-all' }}>
                    {profile.linkedin}
                  </a>
                ) : <span style={{ color: D.muted2, fontSize: '0.92rem' }}>Not provided</span>
              )}
            </div>
            {editingField !== 'linkedin' && (
              <button onClick={() => startEdit('linkedin', profile.linkedin)} style={pencilBtnStyle} onMouseEnter={e => e.currentTarget.style.color = D.gold} onMouseLeave={e => e.currentTarget.style.color = D.muted}><PencilIcon /></button>
            )}
          </div>
        </section>

        {/* ── COMPLETED INTERNSHIPS (Read Only) ── */}
        {completedInternships.length > 0 && (
          <div style={{ backgroundColor: 'rgba(76,175,118,0.06)', border: '1px solid rgba(76,175,118,0.2)', borderRadius: D.radius, padding: '18px 20px', marginBottom: '32px' }}>
            <div style={{ fontWeight: 700, color: D.green, fontSize: '0.88rem', marginBottom: '10px' }}>✓ Completed Internships</div>
            {completedInternships.map((item, i) => (
              <div key={i} style={{ padding: '8px 0', borderBottom: i < completedInternships.length - 1 ? `1px solid rgba(76,175,118,0.15)` : 'none' }}>
                <div style={{ fontWeight: 600, color: D.white, fontSize: '0.9rem' }}>{item.title}</div>
                <div style={{ color: D.muted, fontSize: '0.82rem' }}>{item.companyName}{item.duration ? ` · ${item.duration}` : ''}</div>
              </div>
            ))}
          </div>
        )}

        {/* Danger zone */}
        <div style={{ marginTop: '32px', paddingTop: '24px', borderTop: `1px solid ${D.border}` }}>
          <button
            onClick={() => setIsConfirmDeleteOpen(true)}
            style={{ padding: '10px 22px', backgroundColor: 'transparent', color: D.red, border: `1px solid ${D.red}`, borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody, fontSize: '0.88rem', transition: '0.15s' }}
            onMouseEnter={e => e.currentTarget.style.backgroundColor = 'rgba(217,79,79,0.08)'}
            onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            Remove Portfolio Data
          </button>
        </div>
      </div>

      {/* ── DELETE CONFIRM MODAL ── */}
      {isConfirmDeleteOpen && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ backgroundColor: D.black2, padding: '32px', borderRadius: D.radiusLg, borderTop: `3px solid ${D.red}`, width: '90%', maxWidth: '400px', boxShadow: '0 20px 60px rgba(0,0,0,0.5)', textAlign: 'center', border: `1px solid ${D.border}` }}>
            <div style={{ width: '60px', height: '60px', borderRadius: '50%', backgroundColor: 'rgba(217,79,79,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: D.red, margin: '0 auto 20px' }}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 6h18"></path><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                <line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line>
              </svg>
            </div>
            <h3 style={{ marginTop: 0, marginBottom: '10px', color: D.white, fontFamily: D.fontBody }}>Remove Portfolio Data?</h3>
            <p style={{ color: D.muted, marginBottom: '25px', fontSize: '0.92rem', lineHeight: '1.55' }}>
              This will wipe all portfolio information. The action cannot be undone.
            </p>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={() => setIsConfirmDeleteOpen(false)} style={{ flex: 1, padding: '12px', border: `1px solid ${D.border}`, backgroundColor: 'transparent', color: D.muted, borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody }}>Cancel</button>
              <button onClick={executeDelete} style={{ flex: 1, padding: '12px', border: 'none', backgroundColor: D.red, color: 'white', borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody }}>Yes, Remove</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default StudentProfile;