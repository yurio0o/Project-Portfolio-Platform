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
  
  const accentColor = '#0056b3';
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
  return (
    <div style={{ padding: '40px 20px', display: 'flex', justifyContent: 'center', fontFamily: "'Space Grotesk', sans-serif" }}>
      
      <div style={{ 
        backgroundColor: '#ffffff', 
        borderRadius: '24px', 
        padding: '40px', 
        width: '100%', 
        maxWidth: '550px',
        boxShadow: '0 4px 24px rgba(0,0,0,0.06)', 
        border: '1px solid #eaeaea',
        borderTop: `6px solid ${accentColor}`, 
        textAlign: 'left',
        boxSizing: 'border-box'
      }}>
        
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '20px', marginBottom: '30px', borderBottom: '1px solid #eaeaea', paddingBottom: '20px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ position: 'relative', width: '70px', height: '70px', cursor: 'pointer' }}
              onClick={() => document.getElementById('avatarInput').click()}
              onMouseEnter={e => e.currentTarget.querySelector('.overlay').style.opacity = '1'}
              onMouseLeave={e => e.currentTarget.querySelector('.overlay').style.opacity = '0'}>
              {profile.profilePic ? (
                <img src={profile.profilePic} alt="Profile" style={{ width: '70px', height: '70px', borderRadius: '50%', objectFit: 'cover' }} />
              ) : (
                <div style={{ width: '70px', height: '70px', borderRadius: '50%', backgroundColor: 'rgba(0, 86, 179, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: accentColor }}>
                  <svg width="35" height="35" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                    <circle cx="12" cy="7" r="4"></circle>
                  </svg>
                </div>
              )}
              <div className="overlay" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', borderRadius: '50%', backgroundColor: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0, transition: 'opacity 0.2s' }}>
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
              <span onClick={removePic} style={{ fontSize: '11px', color: '#dc3545', cursor: 'pointer', textDecoration: 'underline', marginTop: '6px' }}>
                Remove photo
              </span>
            )}
          </div>

          <div style={{ paddingTop: '8px' }}>
            <h2 style={{ margin: '0 0 5px 0', color: '#111' }}>{displayName}</h2>
            <p style={{ margin: '0', color: '#666', fontSize: '0.9em' }}>Student Portfolio | {displayEmail}</p>
          </div>
        </div>

        {successMessage && (
          <div style={{ backgroundColor: 'rgba(40, 167, 69, 0.1)', border: '1px solid #28a745', color: '#28a745', padding: '12px', borderRadius: '8px', marginBottom: '20px', textAlign: 'center', fontWeight: 'bold' }}>
            {successMessage}
          </div>
        )}
        
        {error && (
          <div style={{ backgroundColor: 'rgba(220, 53, 69, 0.1)', border: '1px solid #dc3545', color: '#dc3545', padding: '12px', borderRadius: '8px', marginBottom: '20px', textAlign: 'center', fontWeight: 'bold' }}>
            {error}
          </div>
        )}

        {isEditing ? (
          /* Editing Mode - unchanged */
          <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            {/* ... your existing editing form ... */}
            <div style={{ display: 'flex', gap: '15px' }}>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', marginBottom: '8px', color: '#333', fontSize: '0.9em', fontWeight: 'bold' }}>GUC ID</label>
                <input type="text" name="studentId" value={profile.studentId} onChange={handleChange} placeholder="e.g. 61-9282" style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ddd', backgroundColor: '#f9fafb', color: '#333', fontFamily: "'Space Grotesk', sans-serif", boxSizing: 'border-box' }} />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', marginBottom: '8px', color: '#333', fontSize: '0.9em', fontWeight: 'bold' }}>Status</label>
                <select name="status" value={profile.status} onChange={handleChange} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ddd', backgroundColor: '#f9fafb', color: '#333', fontFamily: "'Space Grotesk', sans-serif", boxSizing: 'border-box' }}>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', color: '#333', fontSize: '0.9em', fontWeight: 'bold' }}>Faculty</label>
              <input type="text" name="faculty" value={profile.faculty} onChange={handleChange} placeholder="e.g. Engineering" style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ddd', backgroundColor: '#f9fafb', color: '#333', fontFamily: "'Space Grotesk', sans-serif", boxSizing: 'border-box' }} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', color: '#333', fontSize: '0.9em', fontWeight: 'bold' }}>Major</label>
              <input type="text" name="major" value={profile.major} onChange={handleChange} placeholder="e.g. Computer Science" style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ddd', backgroundColor: '#f9fafb', color: '#333', fontFamily: "'Space Grotesk', sans-serif", boxSizing: 'border-box' }} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', color: '#333', fontSize: '0.9em', fontWeight: 'bold' }}>Top Skills</label>
              <input type="text" name="skills" value={profile.skills} onChange={handleChange} placeholder="e.g. Java, React, SQL" style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ddd', backgroundColor: '#f9fafb', color: '#333', fontFamily: "'Space Grotesk', sans-serif", boxSizing: 'border-box' }} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', color: '#333', fontSize: '0.9em', fontWeight: 'bold' }}>LinkedIn URL (Acts as CV)</label>
              <input type="text" name="linkedin" value={profile.linkedin} onChange={handleChange} placeholder="linkedin.com/in/username" style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ddd', backgroundColor: '#f9fafb', color: '#333', fontFamily: "'Space Grotesk', sans-serif", boxSizing: 'border-box' }} />
            </div>
            <div style={{ display: 'flex', gap: '10px', marginTop: '15px' }}>
              <button onClick={saveProfile} style={{ flex: 1, padding: '12px', backgroundColor: accentColor, color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif" }}>Save Changes</button>
              <button onClick={() => { setIsEditing(false); setError(''); }} style={{ flex: 1, padding: '12px', backgroundColor: '#ffffff', color: '#333', border: '1px solid #ddd', borderRadius: '8px', cursor: 'pointer', fontWeight: '500', fontFamily: "'Space Grotesk', sans-serif" }}>Cancel</button>
            </div>
            <button onClick={() => setIsConfirmDeleteOpen(true)} style={{ width: '100%', padding: '12px', backgroundColor: 'transparent', color: '#dc3545', border: '1px solid #dc3545', borderRadius: '8px', cursor: 'pointer', marginTop: '10px', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif", transition: '0.2s' }}>
              Remove Portfolio Data
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            {/* Your existing profile view fields */}
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: '1px dashed #eaeaea', alignItems: 'center' }}>
              <span style={{ color: '#333', fontWeight: 'bold' }}>Status</span>
              <span style={{ fontWeight: 'bold', fontSize: '0.85em', padding: '6px 12px', borderRadius: '12px', backgroundColor: profile.status === 'Active' ? 'rgba(40, 167, 69, 0.15)' : 'rgba(220, 53, 69, 0.15)', color: profile.status === 'Active' ? '#198754' : '#dc3545' }}>
                {profile.status || 'Unknown'}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: '1px dashed #eaeaea' }}>
              <span style={{ color: '#333', fontWeight: 'bold' }}>GUC ID</span>
              <span style={{ fontWeight: 'normal', color: profile.studentId ? '#555' : '#999', fontFamily: 'monospace', fontSize: '1.1em' }}>{profile.studentId || 'Not specified'}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: '1px dashed #eaeaea' }}>
              <span style={{ color: '#333', fontWeight: 'bold' }}>Faculty</span>
              <span style={{ fontWeight: 'normal', color: profile.faculty ? '#555' : '#999' }}>{profile.faculty || 'Not specified'}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: '1px dashed #eaeaea' }}>
              <span style={{ color: '#333', fontWeight: 'bold' }}>Major</span>
              <span style={{ fontWeight: 'normal', color: profile.major ? '#555' : '#999' }}>{profile.major || 'Not specified'}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: '1px dashed #eaeaea' }}>
              <span style={{ color: '#333', fontWeight: 'bold' }}>Skills</span>
              <span style={{ fontWeight: 'normal', textAlign: 'right', color: profile.skills ? '#555' : '#999' }}>{profile.skills || 'Not specified'}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: '1px dashed #eaeaea' }}>
              <span style={{ color: '#333', fontWeight: 'bold' }}>LinkedIn (CV)</span>
              {profile.linkedin ? (
                <a href={profile.linkedin.startsWith('http') ? profile.linkedin : `https://${profile.linkedin}`} target="_blank" rel="noreferrer" style={{ color: accentColor, textDecoration: 'none', fontWeight: 'normal' }}>{profile.linkedin}</a>
              ) : (
                <span style={{ color: '#999' }}>Not provided</span>
              )}
            </div>

            {/* === QUICK ACTION BUTTONS === */}
            <button
              onClick={() => setCurrentView('student-projects')}
              style={{ marginTop: '25px', padding: '12px', backgroundColor: '#f9fafb', color: accentColor, border: `1px solid ${accentColor}`, borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif" }}
            >
              My Projects
            </button>

            <button
              onClick={() => setCurrentView('my-invitations')}
              style={{ marginTop: '8px', padding: '12px', backgroundColor: '#f9fafb', color: '#6366f1', border: '1px solid #6366f1', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif" }}
            >
              My Invitations
            </button>

                        {/* Internship Button - Smaller & Better Fit */}
            <div 
              onClick={() => setCurrentView('search-internships')}
              style={{
                marginTop: '15px',
                padding: '16px 20px',
                backgroundColor: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: '12px',
                cursor: 'pointer',
                transition: 'all 0.2s',
                display: 'flex',
                alignItems: 'center',
                gap: '14px'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#f1f5f9';
                e.currentTarget.style.borderColor = '#10b981';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#f8fafc';
                e.currentTarget.style.borderColor = '#e2e8f0';
              }}
            >
              <div style={{ fontSize: '28px' }}>🔍</div>
              <div>
                <div style={{ fontWeight: '600', color: '#0f172a', fontSize: '1.1em' }}>
                  Browse Internships
                </div>
                <div style={{ fontSize: '0.9em', color: '#64748b' }}>
                  Find opportunities from companies
                </div>
              </div>
            </div>
                        
            {unreadNotifications.length > 0 && (
              <div style={{ marginTop: '15px', padding: '16px', backgroundColor: '#fffbeb', border: '1px solid #fde68a', borderRadius: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <span style={{ fontWeight: 'bold', color: '#92400e', fontSize: '0.95em' }}>🔔 Notifications ({unreadNotifications.length})</span>
                  <button onClick={markAllRead} style={{ background: 'none', border: 'none', color: '#d97706', cursor: 'pointer', fontSize: '0.8em', fontWeight: '600' }}>Mark all read</button>
                </div>
                {unreadNotifications.slice(0, 3).map(n => (
                  <div key={n.id} style={{ padding: '8px 0', borderBottom: '1px solid #fde68a', fontSize: '0.88em', color: n.type === 'accepted' ? '#166534' : '#991b1b', lineHeight: '1.4' }}>
                    {n.message}
                    <div style={{ fontSize: '0.8em', color: '#78716c', marginTop: '2px' }}>{new Date(n.date).toLocaleDateString()}</div>
                  </div>
                ))}
              </div>
            )}

            
            {completedInternships.length > 0 && (
              <div style={{ marginTop: '15px', padding: '16px', backgroundColor: '#f0fdf4', border: '1px solid #86efac', borderRadius: '12px' }}>
                <div style={{ fontWeight: 'bold', color: '#15803d', fontSize: '0.95em', marginBottom: '10px' }}>✓ Completed Internships</div>
                {completedInternships.map((item, i) => (
                  <div key={i} style={{ padding: '8px 0', borderBottom: i < completedInternships.length - 1 ? '1px solid #bbf7d0' : 'none' }}>
                    <div style={{ fontWeight: '600', color: '#0f172a', fontSize: '0.95em' }}>{item.title}</div>
                    <div style={{ color: '#475569', fontSize: '0.85em' }}>{item.companyName}{item.duration ? ` · ${item.duration}` : ''}</div>
                  </div>
                ))}
              </div>
            )}
             <button
              onClick={() => setIsEditing(true)} 
              style={{ marginTop: '15px', padding: '12px', backgroundColor: accentColor, color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', transition: '0.2s', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif" }}
            >
              Edit Portfolio
            </button>
          </div>
        )}

        <div style={{ marginTop: '40px', paddingTop: '20px', borderTop: '1px solid #eaeaea' }}>
          <button onClick={onLogout} style={{ width: '100%', padding: '12px', backgroundColor: 'transparent', color: '#dc3545', border: 'none', cursor: 'pointer', fontWeight: 'bold', fontSize: '1em', fontFamily: "'Space Grotesk', sans-serif" }}>
            Log Out
          </button>
        </div>
        
      </div>

      {/* Delete Confirmation Modal */}
      {isConfirmDeleteOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ backgroundColor: '#ffffff', padding: '30px', borderRadius: '16px', width: '90%', maxWidth: '400px', color: '#111', boxShadow: '0 10px 30px rgba(0,0,0,0.2)', textAlign: 'center' }}>
            <div style={{ width: '60px', height: '60px', borderRadius: '50%', backgroundColor: 'rgba(220, 53, 69, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#dc3545', margin: '0 auto 20px' }}>
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 6h18"></path>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                <line x1="10" y1="11" x2="10" y2="17"></line>
                <line x1="14" y1="11" x2="14" y2="17"></line>
              </svg>
            </div>
            <h3 style={{ marginTop: 0, marginBottom: '10px', color: '#111' }}>Remove Portfolio Data?</h3>
            <p style={{ color: '#666', marginBottom: '25px', fontSize: '0.95em', lineHeight: '1.5' }}>
              Are you sure you want to completely remove your portfolio information? This action cannot be undone.
            </p>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={() => setIsConfirmDeleteOpen(false)} style={{ flex: 1, padding: '12px', border: '1px solid #ddd', backgroundColor: '#ffffff', color: '#333', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif" }}>Cancel</button>
              <button onClick={executeDelete} style={{ flex: 1, padding: '12px', border: 'none', backgroundColor: '#dc3545', color: 'white', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif" }}>Remove</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default StudentProfile;