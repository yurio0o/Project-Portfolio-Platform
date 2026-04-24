import React, { useState, useEffect } from 'react';

function StudentProfile({ user, onLogout }) {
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

  // 1. LOAD DATA ON MOUNT
  // When the profile loads, check the database for this specific user's saved data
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
    const idRegex = /^([1-9]|[1-5][0-9]|6[0-7])-\d{4}$/;
    
    if (profile.studentId && !idRegex.test(profile.studentId)) {
      setError('Invalid GUC ID. Prefix must be between 1- and 67-, followed by 4 digits (e.g., 61-9282).');
      return;
    }

    // 2. SAVE DATA TO DATABASE
    // Find the user and attach this new profile data to their account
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

  const removeProfileData = () => {
    if (window.confirm("Are you sure you want to completely remove your portfolio information?")) {
      const clearedProfile = {
        studentId: '',
        faculty: '',
        major: '',
        skills: '',
        linkedin: '',
        status: 'Inactive' 
      };

      // 3. DELETE DATA FROM DATABASE
      const existingUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
      const updatedUsers = existingUsers.map(u => 
        u.email === user.email ? { ...u, profileData: clearedProfile } : u
      );
      localStorage.setItem('guc_users', JSON.stringify(updatedUsers));

      setProfile(clearedProfile);
      setIsEditing(false);
      setSuccessMessage('Portfolio information wiped from database.');
      setTimeout(() => setSuccessMessage(''), 3000);
    }
  };

  const displayEmail = user?.email || 'maya.elnaggar@student.guc.edu.eg';
  const displayName = displayEmail.split('@')[0].split('.').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  const accentColor = '#0056b3';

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
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '30px', borderBottom: '1px solid #eaeaea', paddingBottom: '20px' }}>
          
          <div style={{ width: '70px', height: '70px', borderRadius: '50%', backgroundColor: 'rgba(0, 86, 179, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: accentColor }}>
            <svg width="35" height="35" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
              <circle cx="12" cy="7" r="4"></circle>
            </svg>
          </div>
          <div>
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
          <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            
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

            <button onClick={removeProfileData} style={{ width: '100%', padding: '12px', backgroundColor: 'transparent', color: '#dc3545', border: '1px solid #dc3545', borderRadius: '8px', cursor: 'pointer', marginTop: '10px', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif", transition: '0.2s' }}>
              Remove Portfolio Data
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: '1px dashed #eaeaea', alignItems: 'center' }}>
              <span style={{ color: '#333', fontWeight: 'bold' }}>Status</span>
              <span style={{ 
                fontWeight: 'bold', 
                fontSize: '0.85em',
                padding: '6px 12px',
                borderRadius: '12px',
                backgroundColor: profile.status === 'Active' ? 'rgba(40, 167, 69, 0.15)' : 'rgba(220, 53, 69, 0.15)',
                color: profile.status === 'Active' ? '#198754' : '#dc3545'
              }}>
                {profile.status || 'Unknown'}
              </span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: '1px dashed #eaeaea' }}>
              <span style={{ color: '#333', fontWeight: 'bold' }}>GUC ID</span>
              <span style={{ fontWeight: 'normal', color: profile.studentId ? '#555' : '#999', fontFamily: 'monospace', fontSize: '1.1em' }}>
                {profile.studentId || 'Not specified'}
              </span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: '1px dashed #eaeaea' }}>
              <span style={{ color: '#333', fontWeight: 'bold' }}>Faculty</span>
              <span style={{ fontWeight: 'normal', color: profile.faculty ? '#555' : '#999' }}>
                {profile.faculty || 'Not specified'}
              </span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: '1px dashed #eaeaea' }}>
              <span style={{ color: '#333', fontWeight: 'bold' }}>Major</span>
              <span style={{ fontWeight: 'normal', color: profile.major ? '#555' : '#999' }}>
                {profile.major || 'Not specified'}
              </span>
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: '1px dashed #eaeaea' }}>
              <span style={{ color: '#333', fontWeight: 'bold' }}>Skills</span>
              <span style={{ fontWeight: 'normal', textAlign: 'right', color: profile.skills ? '#555' : '#999' }}>
                {profile.skills || 'Not specified'}
              </span>
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: '1px dashed #eaeaea' }}>
              <span style={{ color: '#333', fontWeight: 'bold' }}>LinkedIn (CV)</span>
              {profile.linkedin ? (
                <a href={profile.linkedin.startsWith('http') ? profile.linkedin : `https://${profile.linkedin}`} target="_blank" rel="noreferrer" style={{ color: accentColor, textDecoration: 'none', fontWeight: 'normal' }}>
                  {profile.linkedin}
                </a>
              ) : (
                <span style={{ color: '#999' }}>Not provided</span>
              )}
            </div>
            
            <button onClick={() => setIsEditing(true)} style={{ marginTop: '20px', padding: '12px', backgroundColor: accentColor, color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', transition: '0.2s', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif" }}>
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
    </div>
  );
}

export default StudentProfile;