import React, { useState, useEffect } from 'react';

function EmployerProfile({ user, onLogout, setCurrentView }) {
  // 1. OFFICIAL PROFILE (Commercial Register removed)
 const [profile, setProfile] = useState({
    companyName: '',
    biography: '',
    address: '',
    contactInfo: '',
    mapLocation: ''
  });

  // 2. SCRATCHPAD
  const [draftProfile, setDraftProfile] = useState({});

  const [isEditing, setIsEditing] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  // 3. UI STATES
  const [isMapModalOpen, setIsMapModalOpen] = useState(false);
  const [isConfirmDeleteOpen, setIsConfirmDeleteOpen] = useState(false);

  const D = {
    black: '#0C0C0C', black2: '#141414', black3: '#1C1C1C',
    border: '#303030', gold: '#C9A84C',
    white: '#F9F6EE', muted: '#888070', muted2: '#5A554A',
    green: '#4CAF76', red: '#D94F4F',
    fontDisplay: "'Lora', Georgia, serif",
    fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
    radius: '14px', radiusLg: '20px',
  };

  // LOAD DATA ON MOUNT
  useEffect(() => {
    if (user && user.email) {
      const existingUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
      const currentUser = existingUsers.find(u => u.email === user.email);

      if (currentUser) {
       const registeredName = currentUser.companyName || currentUser.name || currentUser.username || '';

        if (currentUser.employerData) {
          setProfile({
            ...currentUser.employerData,
            companyName: currentUser.employerData.companyName || registeredName
          });
        } else {
          setProfile(prev => ({
            ...prev,
            companyName: registeredName
          }));
        }
      }
    }
  }, [user]);

  const handleEditClick = () => {
    setDraftProfile(profile);
    setIsEditing(true);
  };

  const handleChange = (e) => {
    setDraftProfile({ ...draftProfile, [e.target.name]: e.target.value });
  };

  const openMapModal = () => {
    setIsMapModalOpen(true);
  };

  const confirmLocation = () => {
    const mockLat = (30.0 + Math.random() * 0.05).toFixed(4);
    const mockLng = (31.4 + Math.random() * 0.05).toFixed(4);

    setDraftProfile({
      ...draftProfile,
      mapLocation: `${mockLat}° N, ${mockLng}° E`
    });
    setIsMapModalOpen(false);
  };

  const saveProfile = () => {
    const existingUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
    const updatedUsers = existingUsers.map(u =>
      u.email === user.email ? { ...u, employerData: draftProfile } : u
    );
    localStorage.setItem('guc_users', JSON.stringify(updatedUsers));

    setProfile(draftProfile);
    setIsEditing(false);
    setSuccessMessage('Company profile successfully updated!');
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  // REMOVE DATA
  const executeDelete = () => {
    const existingUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
    const currentUser = existingUsers.find(u => u.email === user.email);

    const registeredName = currentUser ? (currentUser.companyName || currentUser.name || currentUser.username || '') : '';

    const clearedProfile = {
      companyName: registeredName,
      biography: '',
      address: '',
      contactInfo: '',
      mapLocation: ''
    };

    const updatedUsers = existingUsers.map(u =>
      u.email === user.email ? { ...u, employerData: clearedProfile } : u
    );
    localStorage.setItem('guc_users', JSON.stringify(updatedUsers));

    setProfile(clearedProfile);
    setIsEditing(false);
    setIsConfirmDeleteOpen(false);
    setSuccessMessage('Company information wiped from database.');
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  const displayEmail = user?.email || 'hr@company.com';
  const accentColor = '#10B981';

  const inputStyle = {
    width: '100%', padding: '12px', borderRadius: D.radius,
    border: `1px solid ${D.border}`, backgroundColor: D.black3,
    color: D.white, fontFamily: D.fontBody, boxSizing: 'border-box', outline: 'none',
  };

  return (
    <div style={{ padding: '40px 20px', display: 'flex', justifyContent: 'center', fontFamily: D.fontBody, backgroundColor: D.black, minHeight: '100vh' }}>

      <div style={{ backgroundColor: D.black2, borderRadius: '28px', padding: '40px', width: '100%', maxWidth: '600px', boxShadow: '0 8px 40px rgba(0,0,0,0.4)', border: `1px solid ${D.border}`, borderTop: `3px solid ${D.gold}`, textAlign: 'left', boxSizing: 'border-box' }}>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '20px', marginBottom: '30px', borderBottom: `1px solid ${D.border}`, paddingBottom: '20px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div
              style={{ position: 'relative', width: '70px', height: '70px', cursor: 'pointer' }}
              onClick={() => document.getElementById('avatarInputEmployer').click()}
              onMouseEnter={e => e.currentTarget.querySelector('.overlay').style.opacity = '1'}
              onMouseLeave={e => e.currentTarget.querySelector('.overlay').style.opacity = '0'}
            >
              {profile.profilePic ? (
                <img src={profile.profilePic} alt="Company Logo" style={{ width: '70px', height: '70px', borderRadius: '16px', objectFit: 'cover' }} />
              ) : (
                <div style={{ width: '70px', height: '70px', borderRadius: '16px', backgroundColor: 'rgba(201,168,76,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: D.gold, border: `1px solid rgba(201,168,76,0.25)` }}>
                  <svg width="35" height="35" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect>
                    <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path>
                  </svg>
                </div>
              )}
              <div className="overlay" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', borderRadius: '16px', backgroundColor: 'rgba(0,0,0,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0, transition: 'opacity 0.2s' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path>
                  <circle cx="12" cy="13" r="4"></circle>
                </svg>
              </div>
              <input id="avatarInputEmployer" type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => {
                const file = e.target.files[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onloadend = () => {
                  const updatedProfile = { ...profile, profilePic: reader.result };
                  setProfile(updatedProfile);
                  const existingUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
                  const updatedUsers = existingUsers.map(u => u.email === user.email ? { ...u, employerData: updatedProfile } : u);
                  localStorage.setItem('guc_users', JSON.stringify(updatedUsers));
                };
                reader.readAsDataURL(file);
              }} />
            </div>
            {profile.profilePic && (
              <span onClick={() => {
                const updatedProfile = { ...profile, profilePic: null };
                setProfile(updatedProfile);
                const existingUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
                const updatedUsers = existingUsers.map(u => u.email === user.email ? { ...u, employerData: updatedProfile } : u);
                localStorage.setItem('guc_users', JSON.stringify(updatedUsers));
              }} style={{ fontSize: '11px', color: D.red, cursor: 'pointer', textDecoration: 'underline', marginTop: '6px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                Remove photo
              </span>
            )}
          </div>
          <div>
            <h2 style={{ margin: '0 0 5px 0', color: D.white, fontFamily: D.fontDisplay }}>{profile.companyName || 'Company Name Not Set'}</h2>
            <p style={{ margin: '0', color: D.muted, fontSize: '0.9em' }}>{displayEmail}</p>
          </div>
        </div>

        {successMessage && (
          <div style={{ backgroundColor: 'rgba(76,175,118,0.1)', border: `1px solid ${D.green}`, color: D.green, padding: '12px', borderRadius: D.radius, marginBottom: '20px', textAlign: 'center', fontWeight: 700 }}>
            {successMessage}
          </div>
        )}

        {isEditing ? (
          /* --- EDIT MODE --- */
          <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', color: D.muted, fontSize: '0.78em', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Company Name</label>
              <input type="text" name="companyName" value={draftProfile.companyName || ''} onChange={handleChange} placeholder="e.g. Amazon" style={inputStyle} />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '8px', color: D.muted, fontSize: '0.78em', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Short Biography</label>
              <textarea name="biography" value={draftProfile.biography || ''} onChange={handleChange} placeholder="Briefly describe your company..." rows="3" style={{ ...inputStyle, resize: 'vertical' }} />
            </div>

            <div style={{ display: 'flex', gap: '15px' }}>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', marginBottom: '8px', color: D.muted, fontSize: '0.78em', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Contact Info</label>
                <input type="text" name="contactInfo" value={draftProfile.contactInfo || ''} onChange={handleChange} placeholder="Phone or Email" style={inputStyle} />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', marginBottom: '8px', color: D.muted, fontSize: '0.78em', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Text Address</label>
                <input type="text" name="address" value={draftProfile.address || ''} onChange={handleChange} placeholder="e.g. 5th Settlement" style={inputStyle} />
              </div>
            </div>

            <div style={{ padding: '15px', border: `1px dashed ${D.border}`, borderRadius: D.radius, backgroundColor: D.black3 }}>
              <label style={{ display: 'block', marginBottom: '8px', color: D.muted, fontSize: '0.78em', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Company Location</label>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <input type="text" readOnly value={draftProfile.mapLocation || 'No location pinned'} style={{ flex: 1, padding: '10px', borderRadius: '6px', border: `1px solid ${D.border}`, backgroundColor: D.black2, color: D.muted, fontFamily: D.fontBody, outline: 'none' }} />
                <button onClick={openMapModal} style={{ padding: '10px 15px', backgroundColor: '#4285F4', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '5px', fontFamily: D.fontBody }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                  Open Map
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '15px' }}>
              <button onClick={saveProfile} style={{ flex: 1, padding: '12px', backgroundColor: D.gold, color: D.black, border: 'none', borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody }}>Save Company Profile</button>
              <button onClick={() => setIsEditing(false)} style={{ flex: 1, padding: '12px', backgroundColor: 'transparent', color: D.muted, border: `1px solid ${D.border}`, borderRadius: D.radius, cursor: 'pointer', fontWeight: 500, fontFamily: D.fontBody }}>Cancel</button>
            </div>

            <button onClick={() => setIsConfirmDeleteOpen(true)} style={{ width: '100%', padding: '12px', backgroundColor: 'transparent', color: D.red, border: `1px solid ${D.red}`, borderRadius: D.radius, cursor: 'pointer', marginTop: '10px', fontWeight: 700, fontFamily: D.fontBody, transition: '0.2s' }}>
              Remove Company Data
            </button>
          </div>
        ) : (
          /* --- VIEW MODE --- */
          <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <div style={{ paddingBottom: '12px', borderBottom: `1px dashed ${D.border}` }}>
              <span style={{ display: 'block', color: D.white, fontWeight: 700, marginBottom: '5px', fontSize: '0.9em' }}>Company Biography</span>
              <span style={{ fontWeight: 400, color: profile.biography ? D.muted : D.muted2, lineHeight: '1.5' }}>
                {profile.biography || 'No biography provided yet.'}
              </span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: `1px dashed ${D.border}` }}>
              <span style={{ color: D.white, fontWeight: 700, fontSize: '0.9em' }}>Contact Info</span>
              <span style={{ fontWeight: 400, color: profile.contactInfo ? D.muted : D.muted2 }}>{profile.contactInfo || 'Not specified'}</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: `1px dashed ${D.border}` }}>
              <span style={{ color: D.white, fontWeight: 700, fontSize: '0.9em' }}>Address</span>
              <span style={{ fontWeight: 400, color: profile.address ? D.muted : D.muted2 }}>{profile.address || 'Not specified'}</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: `1px dashed ${D.border}`, alignItems: 'center' }}>
              <span style={{ color: D.white, fontWeight: 700, fontSize: '0.9em' }}>Location</span>
              {profile.mapLocation ? (
                <span style={{ fontSize: '0.85em', backgroundColor: 'rgba(201,168,76,0.1)', color: D.gold, padding: '6px 12px', borderRadius: '12px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '5px', border: `1px solid rgba(201,168,76,0.25)` }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                  {profile.mapLocation}
                </span>
              ) : (
                <span style={{ color: D.muted2 }}>Not selected</span>
              )}
            </div>

            <button onClick={handleEditClick} style={{ marginTop: '20px', padding: '12px', backgroundColor: D.gold, color: D.black, border: 'none', borderRadius: D.radius, cursor: 'pointer', transition: '0.2s', fontWeight: 700, fontFamily: D.fontBody }}>
              Edit Company Profile
            </button>

            <button onClick={() => setCurrentView('manage-internships')} style={{ marginTop: '4px', padding: '12px', backgroundColor: D.black3, color: D.white, border: `1px solid ${D.border}`, borderRadius: D.radius, cursor: 'pointer', transition: '0.2s', fontWeight: 700, fontFamily: D.fontBody, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(201,168,76,0.4)'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = D.border; }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>
              Manage Internships
            </button>
          </div>
        )}

        <div style={{ marginTop: '40px', paddingTop: '20px', borderTop: `1px solid ${D.border}` }}>
          <button onClick={onLogout} style={{ width: '100%', padding: '12px', backgroundColor: 'transparent', color: D.red, border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: '1em', fontFamily: D.fontBody }}>
            Log Out
          </button>
        </div>

      </div>

      {/* THE MAP MODAL */}
      {isMapModalOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ backgroundColor: D.black2, padding: '30px', borderRadius: D.radiusLg, borderTop: `3px solid D.gold`, width: '90%', maxWidth: '700px', boxShadow: '0 20px 60px rgba(0,0,0,0.5)', border: `1px solid ${D.border}` }}>

            <h3 style={{ marginTop: 0, marginBottom: '5px', color: D.white, fontFamily: D.fontBody }}>Select Company Location</h3>
            <p style={{ color: D.muted, marginBottom: '20px', fontSize: '0.9em' }}>Drag the map and use the <b>+</b> and <b>-</b> buttons to place your location directly under the center pin.</p>

            <div style={{ position: 'relative', width: '100%', height: '400px', backgroundColor: D.black3, borderRadius: D.radius, overflow: 'hidden', border: `1px solid ${D.border}` }}>
              <iframe
                width="100%"
                height="100%"
                frameBorder="0"
                scrolling="no"
                marginHeight="0"
                marginWidth="0"
                src="https://www.openstreetmap.org/export/embed.html?bbox=31.2,29.95,31.6,30.15&amp;layer=mapnik"
                style={{ pointerEvents: 'auto' }}
              ></iframe>
              <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -100%)', pointerEvents: 'none' }}>
                <svg width="32" height="32" viewBox="0 0 24 32" fill="#ea4335" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 0C5.373 0 0 5.373 0 12c0 9 12 20 12 20s12-11 12-20c0-6.627-5.373-12-12-12z" />
                  <circle cx="12" cy="12" r="4" fill="white" />
                </svg>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '20px' }}>
              <div style={{ fontFamily: 'monospace', color: D.muted, fontSize: '0.9em' }}>
                Align center and confirm
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button onClick={() => setIsMapModalOpen(false)} style={{ padding: '10px 15px', border: `1px solid ${D.border}`, backgroundColor: 'transparent', color: D.muted, borderRadius: '6px', cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody }}>Cancel</button>
                <button onClick={confirmLocation} style={{ padding: '10px 15px', border: 'none', backgroundColor: D.gold, color: D.black, borderRadius: '6px', cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody }}>Confirm Pin</button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* THE CUSTOM DELETE CONFIRMATION MODAL */}
      {isConfirmDeleteOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ backgroundColor: D.black2, padding: '30px', borderRadius: D.radiusLg, borderTop: `3px solid ${D.red}`, width: '90%', maxWidth: '400px', boxShadow: '0 20px 60px rgba(0,0,0,0.5)', textAlign: 'center', border: `1px solid ${D.border}` }}>

            <div style={{ width: '60px', height: '60px', borderRadius: '50%', backgroundColor: 'rgba(217,79,79,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: D.red, margin: '0 auto 20px' }}>
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 6h18"></path>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                <line x1="10" y1="11" x2="10" y2="17"></line>
                <line x1="14" y1="11" x2="14" y2="17"></line>
              </svg>
            </div>

            <h3 style={{ marginTop: 0, marginBottom: '10px', color: D.white, fontFamily: D.fontBody }}>Remove Company Data?</h3>
            <p style={{ color: D.muted, marginBottom: '25px', fontSize: '0.95em', lineHeight: '1.5' }}>
              Are you sure you want to completely remove your company information? This action cannot be undone.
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

export default EmployerProfile;
