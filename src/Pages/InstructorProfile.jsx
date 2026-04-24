import React, { useState } from 'react';

function InstructorProfile({ user }) {
    // Lazy Initialization: Loads from localStorage immediately, preventing React render loop errors
    const [profile, setProfile] = useState(() => {
        const existingUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
        const currentUser = existingUsers.find(u => u.email === user?.email);
        
        return currentUser?.profileData || {
            biography: 'Senior lecturer with over 10 years of experience in Software Engineering and Distributed Systems.',
            researchInterests: 'Human-Computer Interaction, Machine Learning, UI/UX Design',
            education: 'Ph.D. in Computer Science',
            linkedCourses: ['Bachelor Project'] // Automatically linked per requirements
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

    const handleChange = (e) => {
        setProfile({ ...profile, [e.target.name]: e.target.value });
    };

    const toggleCourse = (courseName) => {
        if (courseName === 'Bachelor Project') return; // Enforces the mandatory link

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

    const removeProfileData = () => {
        if (window.confirm("Are you sure you want to remove your profile information?")) {
            const clearedProfile = {
                biography: '',
                researchInterests: '',
                education: '',
                linkedCourses: ['Bachelor Project'] // Bachelor Project remains even on clear
            };
            
            setProfile(clearedProfile);
            
            const existingUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
            const updatedUsers = existingUsers.map(u => 
                u.email === user.email ? { ...u, profileData: clearedProfile } : u
            );
            localStorage.setItem('guc_users', JSON.stringify(updatedUsers));

            setIsEditing(false);
            setSuccessMessage('Profile information removed.');
            setTimeout(() => setSuccessMessage(''), 3000);
        }
    };

    const handleLogout = () => {
        window.location.reload(); // Simple refresh to clear state and return to login
    };

    const displayEmail = user?.email || 'instructor@guc.edu.eg';
    const baseName = displayEmail.split('@')[0].split('.').map(word => word ? word.charAt(0).toUpperCase() + word.slice(1) : '').join(' ');
    const displayName = `Dr. ${baseName || 'Instructor'}`;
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

                <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '30px', borderBottom: '1px solid #eaeaea', paddingBottom: '20px' }}>
                    <div style={{ width: '70px', height: '70px', borderRadius: '50%', backgroundColor: 'rgba(0, 86, 179, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: accentColor }}>
                        <svg width="35" height="35" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                            <circle cx="12" cy="7" r="4"></circle>
                        </svg>
                    </div>
                    <div>
                        <h2 style={{ margin: '0 0 5px 0', color: '#111' }}>{displayName}</h2>
                        <p style={{ margin: '0', color: '#666', fontSize: '0.9em' }}>Faculty Profile | {displayEmail}</p>
                    </div>
                </div>

                {successMessage && (
                    <div style={{ backgroundColor: 'rgba(40, 167, 69, 0.1)', border: '1px solid #28a745', color: '#28a745', padding: '12px', borderRadius: '8px', marginBottom: '20px', textAlign: 'center', fontWeight: 'bold' }}>
                        {successMessage}
                    </div>
                )}

                {/* --- Linked Courses Display --- */}
                <div style={{ marginBottom: '30px' }}>
                    <h4 style={{ margin: '0 0 10px 0', color: '#333', fontWeight: 'bold', fontSize: '0.95em' }}>Linked Courses</h4>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                        {profile.linkedCourses.map(course => (
                            <span key={course} style={{
                                backgroundColor: 'rgba(0, 86, 179, 0.08)',
                                color: accentColor,
                                padding: '6px 14px',
                                borderRadius: '20px',
                                fontSize: '0.85em',
                                fontWeight: 'bold',
                                border: '1px solid rgba(0, 86, 179, 0.2)',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px'
                            }}>
                                {course}
                                {course !== 'Bachelor Project' && isEditing && (
                                    <span onClick={() => toggleCourse(course)} style={{ cursor: 'pointer', fontSize: '1.2em', lineHeight: '1' }}>×</span>
                                )}
                            </span>
                        ))}
                    </div>

                    {/* --- Link New Courses Menu (Visible only in Edit Mode) --- */}
                    {isEditing && (
                        <div style={{ backgroundColor: '#f9fafb', padding: '15px', borderRadius: '12px', border: '1px solid #eee', marginTop: '15px' }}>
                            <p style={{ margin: '0 0 10px 0', fontSize: '0.85em', color: '#666', fontWeight: 'bold' }}>Available to Link:</p>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                {availableCourses.filter(c => !profile.linkedCourses.includes(c)).map(course => (
                                    <div key={course} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.9em', color: '#333' }}>
                                        <span>{course}</span>
                                        <button 
                                            onClick={() => toggleCourse(course)}
                                            style={{ padding: '4px 10px', backgroundColor: 'transparent', border: `1px solid ${accentColor}`, color: accentColor, borderRadius: '6px', cursor: 'pointer', fontSize: '0.8em', fontWeight: 'bold' }}
                                        >
                                            + Link
                                        </button>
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

                        <button onClick={removeProfileData} style={{ width: '100%', padding: '12px', backgroundColor: 'transparent', color: '#dc3545', border: '1px solid #dc3545', borderRadius: '8px', cursor: 'pointer', marginTop: '10px', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif", transition: '0.2s' }}>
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

            </div>
        </div>
    );
}

export default InstructorProfile;