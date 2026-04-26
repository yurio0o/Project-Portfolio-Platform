import React, { useState } from 'react';

function InstructorProfile({ user }) {
    const [profile, setProfile] = useState(() => {
        const existingUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
        const currentUser = existingUsers.find(u => u.email === user?.email);
        
        return currentUser?.profileData || {
            biography: '',
            researchInterests: '',
            education: '',
            linkedCourses: ['']
        };
    });

    const availableCourses = [
        'CSEN 401: Computer Science 1',
        'CSEN 603: Software Engineering',
        'CSEN 501: Advanced Databases',
        'COMM 1001: Introduction to Robotics',
        'CSEN 702: Machine Learning'
    ];

    const [isEditing, setIsEditing] = useState(false);
   const [successMessage, setSuccessMessage] = useState('');
const [isConfirmDeleteOpen, setIsConfirmDeleteOpen] = useState(false);

    const handleChange = (e) => {
        setProfile({ ...profile, [e.target.name]: e.target.value });
    };

    const toggleCourse = (courseName) => {
        if (courseName === 'Bachelor Project') return;
        const updatedCourses = profile.linkedCourses.includes(courseName)
            ? profile.linkedCourses.filter(c => c !== courseName)
            : [...profile.linkedCourses, courseName];
        setProfile({ ...profile, linkedCourses: updatedCourses });
    };

    const saveProfile = () => {
        const existingUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
        const updatedUsers = existingUsers.map(u =>
            u.email === user.email ? { ...u, profileData: profile } : u
        );
        localStorage.setItem('guc_users', JSON.stringify(updatedUsers));
        setIsEditing(false);
        setSuccessMessage('Instructor profile updated successfully!');
        setTimeout(() => setSuccessMessage(''), 3000);
    };

   const executeDelete = () => {
        const clearedProfile = {
            biography: '',
            researchInterests: '',
            education: '',
            linkedCourses: ['Bachelor Project']
        };
        setProfile(clearedProfile);
        const existingUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
        const updatedUsers = existingUsers.map(u =>
            u.email === user.email ? { ...u, profileData: clearedProfile } : u
        );
        localStorage.setItem('guc_users', JSON.stringify(updatedUsers));
        setIsEditing(false);
        setIsConfirmDeleteOpen(false);
        setSuccessMessage('Profile information removed.');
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

    const handleLogout = () => { window.location.reload(); };

    const displayEmail = user?.email || 'instructor@guc.edu.eg';
const existingUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
const currentUserData = existingUsers.find(u => u.email === user?.email);
const baseName = currentUserData?.firstName && currentUserData?.lastName
  ? `${currentUserData.firstName} ${currentUserData.lastName}`
  : displayEmail.split('@')[0].split('.').map(word => word ? word.charAt(0).toUpperCase() + word.slice(1) : '').join(' ');
const displayName = `Dr. ${baseName}`;
    const accentColor = '#0056b3';

    return (
        <div style={{ padding: '40px 20px', display: 'flex', justifyContent: 'center', fontFamily: "'Space Grotesk', sans-serif" }}>
            <div style={{
                backgroundColor: '#ffffff',
                borderRadius: '24px',
                padding: '40px',
                width: '100%',
                maxWidth: '600px',
                boxShadow: '0 4px 24px rgba(0,0,0,0.06)',
                border: '1px solid #eaeaea',
                borderTop: `6px solid ${accentColor}`,
                textAlign: 'left',
                boxSizing: 'border-box'
            }}>

                {/* Header */}
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '20px', marginBottom: '30px', borderBottom: '1px solid #eaeaea', paddingBottom: '20px' }}>
                    
                    {/* Avatar + Remove below */}
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                        <div
                            style={{ position: 'relative', width: '70px', height: '70px', cursor: 'pointer' }}
                            onClick={() => document.getElementById('avatarInputInstructor').click()}
                            onMouseEnter={e => e.currentTarget.querySelector('.overlay').style.opacity = '1'}
                            onMouseLeave={e => e.currentTarget.querySelector('.overlay').style.opacity = '0'}
                        >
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
                            <input id="avatarInputInstructor" type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => {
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
                            <span onClick={removePic} style={{ fontSize: '11px', color: '#dc3545', cursor: 'pointer', textDecoration: 'underline', marginTop: '6px', textAlign: 'center' }}>
                                Remove photo
                            </span>
                        )}
                    </div>

                    {/* Name + Email */}
                    <div style={{ paddingTop: '8px' }}>
                        <h2 style={{ margin: '0 0 5px 0', color: '#111' }}>{displayName}</h2>
                        <p style={{ margin: '0', color: '#666', fontSize: '0.9em' }}>{displayEmail}</p>
                    </div>
                </div>

                {successMessage && (
                    <div style={{ backgroundColor: 'rgba(40, 167, 69, 0.1)', border: '1px solid #28a745', color: '#28a745', padding: '12px', borderRadius: '8px', marginBottom: '20px', textAlign: 'center', fontWeight: 'bold' }}>
                        {successMessage}
                    </div>
                )}

                {/* Linked Courses */}
                <div style={{ marginBottom: '30px' }}>
                    <h4 style={{ margin: '0 0 10px 0', color: '#333', fontWeight: 'bold', fontSize: '0.95em' }}>Linked Courses</h4>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                        {profile.linkedCourses.map(course => (
                            <span key={course} style={{ backgroundColor: 'rgba(0, 86, 179, 0.08)', color: accentColor, padding: '6px 14px', borderRadius: '20px', fontSize: '0.85em', fontWeight: 'bold', border: '1px solid rgba(0, 86, 179, 0.2)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                {course}
                                {course !== 'Bachelor Project' && isEditing && (
                                    <span onClick={() => toggleCourse(course)} style={{ cursor: 'pointer', fontSize: '1.2em', lineHeight: '1' }}>×</span>
                                )}
                            </span>
                        ))}
                    </div>
                    {isEditing && (
                        <div style={{ backgroundColor: '#f9fafb', padding: '15px', borderRadius: '12px', border: '1px solid #eee', marginTop: '15px' }}>
                            <p style={{ margin: '0 0 10px 0', fontSize: '0.85em', color: '#666', fontWeight: 'bold' }}>Available to Link:</p>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                {availableCourses.filter(c => !profile.linkedCourses.includes(c)).map(course => (
                                    <div key={course} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.9em', color: '#333' }}>
                                        <span>{course}</span>
                                        <button onClick={() => toggleCourse(course)} style={{ padding: '4px 10px', backgroundColor: 'transparent', border: `1px solid ${accentColor}`, color: accentColor, borderRadius: '6px', cursor: 'pointer', fontSize: '0.8em', fontWeight: 'bold' }}>+ Link</button>
                                    </div>
                                ))}
                                {availableCourses.filter(c => !profile.linkedCourses.includes(c)).length === 0 && (
                                    <span style={{ fontSize: '0.85em', color: '#999' }}>All available courses are linked.</span>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                {isEditing ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '8px', color: '#555', fontSize: '0.9em', fontWeight: 'bold' }}>Educational Background</label>
                            <input type="text" name="education" value={profile.education} onChange={handleChange} placeholder="e.g. Ph.D. in Computer Science" style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ddd', backgroundColor: '#f9fafb', color: '#333', fontFamily: "'Space Grotesk', sans-serif", boxSizing: 'border-box' }} />
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '8px', color: '#555', fontSize: '0.9em', fontWeight: 'bold' }}>Short Biography</label>
                            <textarea name="biography" value={profile.biography} onChange={handleChange} placeholder="Enter your academic biography..." rows="4" style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ddd', backgroundColor: '#f9fafb', color: '#333', fontFamily: "'Space Grotesk', sans-serif", boxSizing: 'border-box', resize: 'vertical' }} />
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '8px', color: '#555', fontSize: '0.9em', fontWeight: 'bold' }}>Research Interests</label>
                            <textarea name="researchInterests" value={profile.researchInterests} onChange={handleChange} placeholder="e.g. AI, Data Mining..." rows="3" style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ddd', backgroundColor: '#f9fafb', color: '#333', fontFamily: "'Space Grotesk', sans-serif", boxSizing: 'border-box', resize: 'vertical' }} />
                        </div>
                        <div style={{ display: 'flex', gap: '10px', marginTop: '15px' }}>
                            <button onClick={saveProfile} style={{ flex: 1, padding: '12px', backgroundColor: accentColor, color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif" }}>Save Changes</button>
                            <button onClick={() => setIsEditing(false)} style={{ flex: 1, padding: '12px', backgroundColor: '#ffffff', color: '#333', border: '1px solid #ddd', borderRadius: '8px', cursor: 'pointer', fontWeight: '500', fontFamily: "'Space Grotesk', sans-serif" }}>Cancel</button>
                        </div>
                       <button onClick={() => setIsConfirmDeleteOpen(true)} style={{ width: '100%', padding: '12px', backgroundColor: 'transparent', color: '#dc3545', border: '1px solid #dc3545', borderRadius: '8px', cursor: 'pointer', marginTop: '10px', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif", transition: '0.2s' }}>
                            Remove Profile Data
                        </button>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        <div>
                            <h4 style={{ margin: '0 0 8px 0', color: '#333', fontWeight: 'bold', fontSize: '0.95em', borderBottom: '1px dashed #eaeaea', paddingBottom: '5px' }}>Educational Background</h4>
                            <p style={{ margin: '0', color: profile.education ? '#555' : '#999', fontWeight: 'normal' }}>{profile.education || 'Not specified'}</p>
                        </div>
                        <div>
                            <h4 style={{ margin: '0 0 8px 0', color: '#333', fontWeight: 'bold', fontSize: '0.95em', borderBottom: '1px dashed #eaeaea', paddingBottom: '5px' }}>Biography</h4>
                            <p style={{ margin: '0', color: profile.biography ? '#555' : '#999', fontWeight: 'normal', lineHeight: '1.6' }}>{profile.biography || 'Not specified'}</p>
                        </div>
                        <div>
                            <h4 style={{ margin: '0 0 8px 0', color: '#333', fontWeight: 'bold', fontSize: '0.95em', borderBottom: '1px dashed #eaeaea', paddingBottom: '5px' }}>Research Interests</h4>
                            <p style={{ margin: '0', color: profile.researchInterests ? '#555' : '#999', fontWeight: 'normal', lineHeight: '1.6' }}>{profile.researchInterests || 'Not specified'}</p>
                        </div>
                        <button onClick={() => setIsEditing(true)} style={{ marginTop: '10px', padding: '12px', backgroundColor: accentColor, color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', transition: '0.2s', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif" }}>
                            Edit Profile & Courses
                        </button>
                    </div>
                )}

                <div style={{ marginTop: '40px', paddingTop: '20px', borderTop: '1px solid #eaeaea' }}>
                    <button onClick={handleLogout} style={{ width: '100%', padding: '12px', backgroundColor: 'transparent', color: '#dc3545', border: 'none', cursor: 'pointer', fontWeight: 'bold', fontSize: '1em', fontFamily: "'Space Grotesk', sans-serif" }}>
                        Log Out
                    </button>
                </div>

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
            <h3 style={{ marginTop: 0, marginBottom: '10px', color: '#111' }}>Remove Profile Data?</h3>
            <p style={{ color: '#666', marginBottom: '25px', fontSize: '0.95em', lineHeight: '1.5' }}>
              Are you sure you want to completely remove your profile information? This action cannot be undone.
            </p>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={() => setIsConfirmDeleteOpen(false)} style={{ flex: 1, padding: '12px', border: '1px solid #ddd', backgroundColor: '#ffffff', color: '#333', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif" }}>Cancel</button>
              <button onClick={executeDelete} style={{ flex: 1, padding: '12px', border: 'none', backgroundColor: '#dc3545', color: 'white', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif" }}>Remove</button>
            </div>
          </div>
        </div>
      )}
    </div>
        </div>
    );
}

export default InstructorProfile;