import React, { useState, useEffect } from 'react';

function EmployerProfile({ user, onLogout }) {
  // 1. OFFICIAL PROFILE (Commercial Register removed)
  const [profile, setProfile] = useState({
    companyName: '',
    biography: '',
    address: '',
    contactInfo: '',
    mapLocation: '',
    verificationPdf: null
  });

  // 2. SCRATCHPAD 
  const [draftProfile, setDraftProfile] = useState({});

  const [isEditing, setIsEditing] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  
  // 3. UI STATES
  const [isMapModalOpen, setIsMapModalOpen] = useState(false);
  const [isConfirmDeleteOpen, setIsConfirmDeleteOpen] = useState(false);

  // LOAD DATA ON MOUNT 
  useEffect(() => {
    if (user && user.email) {
      const existingUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
      const currentUser = existingUsers.find(u => u.email === user.email);
      
      if (currentUser) {
        const registeredName = currentUser.companyName || currentUser.name || currentUser.username || '';
        const registeredVerificationPdf = currentUser.verificationPdf|| null;
        
        if (currentUser.employerData) {
          setProfile({
            ...currentUser.employerData,
            companyName: currentUser.employerData.companyName || registeredName,
            verificationPdf: currentUser.employerData.verificationPdf || registeredVerificationPdf
          });
        } else {
          setProfile(prev => ({ 
            ...prev, 
            companyName: registeredName,
            verificationPdf: registeredVerificationPdf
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

  const handleFileUpload = (e, documentType) => {
    const file = e.target.files[0];
    if (file) {
      setDraftProfile({ ...draftProfile, [documentType]: file.name });
    }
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
      mapLocation: '',
      verificationPdf: null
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

  return (
    <div style={{ padding: '40px 20px', display: 'flex', justifyContent: 'center', fontFamily: "'Space Grotesk', sans-serif" }}>
      
      <div style={{ backgroundColor: '#ffffff', borderRadius: '24px', padding: '40px', width: '100%', maxWidth: '600px', boxShadow: '0 4px 24px rgba(0,0,0,0.06)', border: '1px solid #eaeaea', borderTop: `6px solid ${accentColor}`, textAlign: 'left', boxSizing: 'border-box' }}>
        
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '20px', marginBottom: '30px', borderBottom: '1px solid #eaeaea', paddingBottom: '20px' }}>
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
                <div style={{ width: '70px', height: '70px', borderRadius: '16px', backgroundColor: 'rgba(16, 185, 129, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: accentColor }}>
                  <svg width="35" height="35" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect>
                    <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path>
                  </svg>
                </div>
              )}
              <div className="overlay" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', borderRadius: '16px', backgroundColor: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0, transition: 'opacity 0.2s' }}>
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
              }} style={{ fontSize: '11px', color: '#dc3545', cursor: 'pointer', textDecoration: 'underline', marginTop: '6px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                Remove photo
              </span>
            )}
          </div>
          <div>
            <h2 style={{ margin: '0 0 5px 0', color: '#111' }}>{profile.companyName || 'Company Name Not Set'}</h2>
            <p style={{ margin: '0', color: '#666', fontSize: '0.9em' }}>{displayEmail}</p>
          </div>
        </div>

        {successMessage && (
          <div style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', border: `1px solid ${accentColor}`, color: accentColor, padding: '12px', borderRadius: '8px', marginBottom: '20px', textAlign: 'center', fontWeight: 'bold' }}>
            {successMessage}
          </div>
        )}

        {isEditing ? (
          /* --- EDIT MODE --- */
          <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', color: '#333', fontSize: '0.9em', fontWeight: 'bold' }}>Company Name</label>
              <input type="text" name="companyName" value={draftProfile.companyName || ''} onChange={handleChange} placeholder="e.g. Amazon" style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ddd', backgroundColor: '#f9fafb', color: '#111', fontFamily: "'Space Grotesk', sans-serif", boxSizing: 'border-box' }} />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '8px', color: '#333', fontSize: '0.9em', fontWeight: 'bold' }}>Short Biography</label>
              <textarea name="biography" value={draftProfile.biography || ''} onChange={handleChange} placeholder="Briefly describe your company..." rows="3" style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ddd', backgroundColor: '#f9fafb', color: '#111', fontFamily: "'Space Grotesk', sans-serif", boxSizing: 'border-box', resize: 'vertical' }} />
            </div>

            <div style={{ display: 'flex', gap: '15px' }}>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', marginBottom: '8px', color: '#333', fontSize: '0.9em', fontWeight: 'bold' }}>Contact Info</label>
                <input type="text" name="contactInfo" value={draftProfile.contactInfo || ''} onChange={handleChange} placeholder="Phone or Email" style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ddd', backgroundColor: '#f9fafb', color: '#111', fontFamily: "'Space Grotesk', sans-serif", boxSizing: 'border-box' }} />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', marginBottom: '8px', color: '#333', fontSize: '0.9em', fontWeight: 'bold' }}>Text Address</label>
                <input type="text" name="address" value={draftProfile.address || ''} onChange={handleChange} placeholder="e.g. 5th Settlement" style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ddd', backgroundColor: '#f9fafb', color: '#111', fontFamily: "'Space Grotesk', sans-serif", boxSizing: 'border-box' }} />
              </div>
            </div>

            <div style={{ padding: '15px', border: '1px dashed #cbd5e1', borderRadius: '8px', backgroundColor: '#f8fafc' }}>
              <label style={{ display: 'block', marginBottom: '8px', color: '#333', fontSize: '0.9em', fontWeight: 'bold' }}>Company Location</label>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <input type="text" readOnly value={draftProfile.mapLocation || 'No location pinned'} style={{ flex: 1, padding: '10px', borderRadius: '6px', border: '1px solid #ddd', backgroundColor: '#e2e8f0', color: '#64748b' }} />
                <button onClick={openMapModal} style={{ padding: '10px 15px', backgroundColor: '#4285F4', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                  Open Map
                </button>
              </div>
            </div>

            {/* UPDATED: Verification PDF Upload (Tax ID Only) */}
            <div style={{ padding: '15px', border: '1px dashed #cbd5e1', borderRadius: '8px', backgroundColor: '#f8fafc' }}>
              <label style={{ display: 'block', marginBottom: '12px', color: '#333', fontSize: '0.9em', fontWeight: 'bold' }}>Verification PDF</label>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <button type="button" onClick={() => document.getElementById('verificationPdfInput').click()} style={{ padding: '8px 12px', backgroundColor: '#e2e8f0', color: '#333', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '0.85em', fontWeight: 'bold' }}>
                    Upload Verification PDF
                  </button>
                  <span style={{ fontSize: '0.85em', color: draftProfile.verificationPdf ? '#111' : '#666', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '200px' }}>
                    {draftProfile.verificationPdf || 'No file selected'}
                  </span>
                  <input id="verificationPdfInput" type="file" accept=".pdf,.jpg,.png" style={{ display: 'none' }} onChange={(e) => handleFileUpload(e, 'verificationPdf')} />
                </div>
              </div>
            </div>
            
            <div style={{ display: 'flex', gap: '10px', marginTop: '15px' }}>
              <button onClick={saveProfile} style={{ flex: 1, padding: '12px', backgroundColor: accentColor, color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif" }}>Save Company Profile</button>
              <button onClick={() => setIsEditing(false)} style={{ flex: 1, padding: '12px', backgroundColor: '#ffffff', color: '#333', border: '1px solid #ddd', borderRadius: '8px', cursor: 'pointer', fontWeight: '500', fontFamily: "'Space Grotesk', sans-serif" }}>Cancel</button>
            </div>

            <button onClick={() => setIsConfirmDeleteOpen(true)} style={{ width: '100%', padding: '12px', backgroundColor: 'transparent', color: '#dc3545', border: '1px solid #dc3545', borderRadius: '8px', cursor: 'pointer', marginTop: '10px', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif", transition: '0.2s' }}>
              Remove Company Data
            </button>
          </div>
        ) : (
          /* --- VIEW MODE --- */
          <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <div style={{ paddingBottom: '12px', borderBottom: '1px dashed #eaeaea' }}>
              <span style={{ display: 'block', color: '#333', fontWeight: 'bold', marginBottom: '5px' }}>Company Biography</span>
              <span style={{ fontWeight: 'normal', color: profile.biography ? '#555' : '#999', lineHeight: '1.5' }}>
                {profile.biography || 'No biography provided yet.'}
              </span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: '1px dashed #eaeaea' }}>
              <span style={{ color: '#333', fontWeight: 'bold' }}>Contact Info</span>
              <span style={{ fontWeight: 'normal', color: profile.contactInfo ? '#555' : '#999' }}>{profile.contactInfo || 'Not specified'}</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: '1px dashed #eaeaea' }}>
              <span style={{ color: '#333', fontWeight: 'bold' }}>Address</span>
              <span style={{ fontWeight: 'normal', color: profile.address ? '#555' : '#999' }}>{profile.address || 'Not specified'}</span>
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: '1px dashed #eaeaea', alignItems: 'center' }}>
              <span style={{ color: '#333', fontWeight: 'bold' }}>Location</span>
              {profile.mapLocation ? (
                <span style={{ fontSize: '0.85em', backgroundColor: 'rgba(16, 185, 129, 0.1)', color: accentColor, padding: '6px 12px', borderRadius: '12px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                  {profile.mapLocation}
                </span>
              ) : (
                <span style={{ color: '#999' }}>Not selected</span>
              )}
            </div>

            {/* UPDATED: Verification PDF Display (Tax ID Only) */}
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: '1px dashed #eaeaea', alignItems: 'flex-start' }}>
              <span style={{ color: '#333', fontWeight: 'bold' }}>Verification PDF</span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'flex-end' }}>
                {profile.verificationPdf ? (
                  <span style={{ fontSize: '0.85em', backgroundColor: '#f1f5f9', color: '#475569', padding: '4px 10px', borderRadius: '6px', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '5px' }}>
                    📄 {profile.verificationPdf}
                  </span>
                ) : (
                  <span style={{ color: '#999', fontSize: '0.85em' }}>Tax ID missing</span>
                )}
              </div>
            </div>
            
            <button onClick={handleEditClick} style={{ marginTop: '20px', padding: '12px', backgroundColor: accentColor, color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', transition: '0.2s', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif" }}>
              Edit Company Profile
            </button>
          </div>
        )}

        <div style={{ marginTop: '40px', paddingTop: '20px', borderTop: '1px solid #eaeaea' }}>
          <button onClick={onLogout} style={{ width: '100%', padding: '12px', backgroundColor: 'transparent', color: '#dc3545', border: 'none', cursor: 'pointer', fontWeight: 'bold', fontSize: '1em', fontFamily: "'Space Grotesk', sans-serif" }}>
            Log Out
          </button>
        </div>
        
      </div>

      {/* THE MAP MODAL */}
      {isMapModalOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ backgroundColor: '#ffffff', padding: '30px', borderRadius: '16px', width: '90%', maxWidth: '700px', color: '#111', boxShadow: '0 10px 30px rgba(0,0,0,0.2)' }}>
            
            <h3 style={{ marginTop: 0, marginBottom: '5px', color: '#111' }}>Select Company Location</h3>
            <p style={{ color: '#666', marginBottom: '20px', fontSize: '0.9em' }}>Drag the map and use the <b>+</b> and <b>-</b> buttons to place your location directly under the center pin.</p>

            <div style={{ position: 'relative', width: '100%', height: '400px', backgroundColor: '#e2e8f0', borderRadius: '8px', overflow: 'hidden', border: '1px solid #ddd' }}>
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
              <div style={{ fontFamily: 'monospace', color: '#666', fontSize: '0.9em' }}>
                Align center and confirm
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button onClick={() => setIsMapModalOpen(false)} style={{ padding: '10px 15px', border: '1px solid #ddd', backgroundColor: '#ffffff', color: '#111', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>Cancel</button>
                <button onClick={confirmLocation} style={{ padding: '10px 15px', border: 'none', backgroundColor: accentColor, color: 'white', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>Confirm Pin</button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* THE CUSTOM DELETE CONFIRMATION MODAL */}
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

            <h3 style={{ marginTop: 0, marginBottom: '10px', color: '#111' }}>Remove Company Data?</h3>
            <p style={{ color: '#666', marginBottom: '25px', fontSize: '0.95em', lineHeight: '1.5' }}>
              Are you sure you want to completely remove your company information? This action cannot be undone.
            </p>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={() => setIsConfirmDeleteOpen(false)} style={{ flex: 1, padding: '12px', border: '1px solid #ddd', backgroundColor: '#ffffff', color: '#333', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif" }}>Cancel</button>
              <button onClick={executeDelete} style={{ flex: 1, padding: '12px', border: 'none', backgroundColor: '#dc3545', color: 'white', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif" }}>Yes, Remove</button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

export default EmployerProfile;