import React, { useState } from 'react';

function InstructorProfile({ user }) {
    const [profile, setProfile] = useState(() => {
        const existingUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
        const currentUser = existingUsers.find(u => u.email === user?.email);
        
        return currentUser?.profileData || {
            biography: '',
            researchInterests: '',
            education: '',
            // Ensure Bachelor Project is always there by default if no data exists
            linkedCourses: ['Bachelor Project'] 
        };
    });

    const [isEditing, setIsEditing] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');
    const [isConfirmDeleteOpen, setIsConfirmDeleteOpen] = useState(false);
    
    // NEW: State to track what the user is typing in the Add Course box
 const [newCourseInput, setNewCourseInput] = useState('');
 const [isBrowseCoursesOpen, setIsBrowseCoursesOpen] = useState(false);
 const [courseSearchQuery, setCourseSearchQuery] = useState('');
 const [confirmUnlinkCourse, setConfirmUnlinkCourse] = useState(null);
const [notification, setNotification] = useState(() => {
    const reqs = JSON.parse(localStorage.getItem('guc_course_requests')) || [];
    const unseen = reqs.filter(r => r.instructorEmail === user?.email && r.status === 'rejected' && !r.seenByInstructor);
    if (unseen.length === 0) return null;
    const updated = reqs.map(r => unseen.find(u => u.id === r.id) ? { ...r, seenByInstructor: true } : r);
    localStorage.setItem('guc_course_requests', JSON.stringify(updated));
    const names = unseen.map(r => `• ${r.course} (${r.type})`).join('\n');
    return { message: `Admin rejected the following requests:\n${names}`, isError: true, autoDismiss: true };
});
const [showAllCourses, setShowAllCourses] = useState(false);
    React.useEffect(() => {
        if (notification?.autoDismiss) {
            const t = setTimeout(() => setNotification(null), 5000);
            return () => clearTimeout(t);
        }
    }, []);
const allCourses = JSON.parse(localStorage.getItem('guc_courses')) || [];
const courseRequests = JSON.parse(localStorage.getItem('guc_course_requests')) || [];
const myRequests = courseRequests.filter(r => r.instructorEmail === user?.email);
const rejectedRequests = myRequests.filter(r => r.status === 'rejected' && !r.seenByInstructor);

    const handleChange = (e) => {
        setProfile({ ...profile, [e.target.name]: e.target.value });
    };
    const addAdminNotification = (message) => {
    const all = JSON.parse(localStorage.getItem('guc_notifications')) || [];
    const newNotif = {
        id: Date.now(),
        message: message,
        role: 'Administrator',
        isRead: false,
        date: new Date().toISOString().split('T')[0]
    };
    all.unshift(newNotif);
    localStorage.setItem('guc_notifications', JSON.stringify(all));
    };
    // NEW: Function to handle adding a typed course
    const handleAddCourse = (e) => {
        e.preventDefault();
        const trimmedCourse = newCourseInput.trim();
        if (!trimmedCourse) return;
        const matchedCourse = allCourses.find(c => 
    `${c.code}: ${c.name}`.toLowerCase() === trimmedCourse.toLowerCase()
);
if (!matchedCourse) {
    setNotification({ message: 'This course does not exist in the system. Please enter an exact match from the available courses list.', isError: true });
    return;
}

        if (profile.linkedCourses.includes(trimmedCourse)) {
            setNotification({ message: 'This course is already linked.', isError: true });
            return;
        }

        const existingRequests = JSON.parse(localStorage.getItem('guc_course_requests')) || [];
        const alreadyRequested = existingRequests.some(r => r.instructorEmail === user?.email && r.course === trimmedCourse && r.status === 'pending');
        if (alreadyRequested) {
           setNotification({ message: 'You already have a pending request for this course.', isError: true });
            return;
        }

        const newRequest = {
            id: Date.now(),
            instructorEmail: user?.email,
            instructorName: displayName,
            course: trimmedCourse,
            type: 'link',
            status: 'pending'
        };
        existingRequests.push(newRequest);
        localStorage.setItem('guc_course_requests', JSON.stringify(existingRequests));
        AdminNotification(`${displayName} has requested to link to course: ${trimmedCourse}`);
        addAdminNotification(`${displayName} has requested to link to course: ${trimmedCourse}`);
        setNewCourseInput('');
        
        setNotification({ message: 'Link request sent to admin for approval.', isError: false });
setTimeout(() => setNotification(null), 4000);
    };
    // UPDATED: Function to handle removing a course (replaced toggleCourse)
    const removeCourse = (courseName) => {
        if (courseName === 'Bachelor Project') return;

        const existingRequests = JSON.parse(localStorage.getItem('guc_course_requests')) || [];
        const alreadyRequested = existingRequests.some(r => r.instructorEmail === user?.email && r.course === courseName && r.type === 'unlink' && r.status === 'pending');
        if (alreadyRequested) {
           setNotification({ message: 'You already have a pending unlink request for this course.', isError: true });
            return;
        }

        const newRequest = {
            id: Date.now(),
            instructorEmail: user?.email,
            instructorName: displayName,
            course: courseName,
            type: 'unlink',
            status: 'pending'
        };
        existingRequests.push(newRequest);
        localStorage.setItem('guc_course_requests', JSON.stringify(existingRequests));
        addAdminNotification(`${displayName} has requested to unlink from course: ${courseName}`);
        setNotification({ message: 'Unlink request sent to admin for approval.', isError: false });
setTimeout(() => setNotification(null), 4000);
    };

    const saveProfile = () => {
        const existingUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
        const updatedUsers = existingUsers.map(u =>
            u.email === user.email ? { ...u, profileData: profile } : u
        );
        localStorage.setItem('guc_users', JSON.stringify(updatedUsers));
        setIsEditing(false);
        setNotification(null);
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
{notification && (
    <div style={{
        backgroundColor: notification.isError ? 'rgba(220, 53, 69, 0.1)' : 'rgba(217, 119, 6, 0.1)',
        border: `1px solid ${notification.isError ? '#dc3545' : '#d97706'}`,
        color: notification.isError ? '#dc3545' : '#d97706',
        padding: '12px',
        borderRadius: '8px',
        marginBottom: '20px',
        textAlign: 'center',
        fontWeight: 'bold'
   }}>
        {notification.message.split('\n').map((line, i) => (
            <div key={i} style={{ textAlign: 'left' }}>{line}</div>
        ))}
    </div>
)}

                {/* Linked Courses */}
                <div style={{ marginBottom: '30px' }}>
                    
                   {/* All Available Courses */}
                    {(
                        <div style={{ marginBottom: '20px', paddingBottom: '20px', borderBottom: '1px dashed #eaeaea' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                                <h4 style={{ margin: 0, color: '#333', fontWeight: 'bold', fontSize: '0.95em' }}>All Available Courses</h4>
                                <span onClick={() => setShowAllCourses(!showAllCourses)} style={{ fontSize: '0.82em', color: accentColor, cursor: 'pointer', fontWeight: 'bold', padding: '4px 10px', border: `1px solid ${accentColor}`, borderRadius: '8px' }}>
                                    {showAllCourses ? 'Hide ▲' : 'Show ▼'}
                                </span>
                            </div>
                            {showAllCourses && (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                    {allCourses.length === 0 ? (
                                        <span style={{ fontSize: '0.85em', color: '#999', fontStyle: 'italic' }}>No courses have been added yet.</span>
                                    ) : (
                                        allCourses.map(course => (
                                            <div key={course.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', backgroundColor: '#f9fafb', borderRadius: '10px', border: '1px solid #eaeaea' }}>
                                                <span style={{ fontSize: '0.9em', color: '#333', fontWeight: '500' }}>{course.name}</span>
                                                <span style={{ color: accentColor, fontWeight: 'bold', backgroundColor: 'rgba(0,86,179,0.08)', padding: '3px 10px', borderRadius: '8px', fontSize: '0.85em' }}>{course.code}</span>
                                            </div>
                                        ))
                                    )}
                                </div>
                            )}
                       </div>
                    )}

                    <h4 style={{ margin: '0 0 10px 0', color: '#333', fontWeight: 'bold', fontSize: '0.95em' }}>Linked Courses</h4>
                    
                    {/* Display currently linked courses */}
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                        {profile.linkedCourses.filter(c => c).map(course => {
                            const unlinkPending = myRequests.some(r => r.course === course && r.type === 'unlink' && r.status === 'pending');
                            return (
                                <span key={course} style={{ backgroundColor: 'rgba(0, 86, 179, 0.08)', color: accentColor, padding: '6px 14px', borderRadius: '20px', fontSize: '0.85em', fontWeight: 'bold', border: '1px solid rgba(0, 86, 179, 0.2)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    {course}
                                    {unlinkPending && <span style={{ fontSize: '0.75em', color: '#d97706', fontWeight: 'bold', backgroundColor: 'rgba(217,119,6,0.12)', border: '1px solid #d97706', borderRadius: '6px', padding: '2px 7px' }}>unlink pending</span>}
                                    {course !== 'Bachelor Project' && isEditing && !unlinkPending && (
                                        <span onClick={() => setConfirmUnlinkCourse(course)} style={{ cursor: 'pointer', fontSize: '1.2em', lineHeight: '1' }}>×</span>
                                    )}
                                </span>
                            );
                        })}
                        {myRequests.filter(r => r.type === 'link' && r.status === 'pending').map(r => (
                            <span key={r.id} style={{ backgroundColor: 'rgba(245,158,11,0.08)', color: '#d97706', padding: '6px 14px', borderRadius: '20px', fontSize: '0.85em', fontWeight: 'bold', border: '1px dashed #d97706', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                {r.course} <span style={{ fontSize: '0.75em', fontWeight: 'normal' }}>(pending)</span>
                            </span>
                        ))}
                    </div>
 

                   {isEditing && (
                        <button
                            onClick={() => { setIsBrowseCoursesOpen(true); setCourseSearchQuery(''); }}
                            style={{ marginTop: '15px', width: '100%', padding: '12px', backgroundColor: '#f9fafb', color: accentColor, border: `1px dashed ${accentColor}`, borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif", fontSize: '0.9em' }}
                        >
                            + Browse & Add Course
                        </button>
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
                            <button onClick={() => { setIsEditing(false); setNotification(null); }} style={{ flex: 1, padding: '12px', backgroundColor: '#ffffff', color: '#333', border: '1px solid #ddd', borderRadius: '8px', cursor: 'pointer', fontWeight: '500', fontFamily: "'Space Grotesk', sans-serif" }}>Cancel</button>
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
                 

            {confirmUnlinkCourse && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100 }}>
                    <div style={{ backgroundColor: '#ffffff', padding: '30px', borderRadius: '16px', width: '90%', maxWidth: '380px', boxShadow: '0 10px 30px rgba(0,0,0,0.2)', textAlign: 'center' }}>
                        <div style={{ width: '52px', height: '52px', borderRadius: '50%', backgroundColor: 'rgba(220,53,69,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#dc3545', margin: '0 auto 16px' }}>
                            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <circle cx="12" cy="12" r="10"></circle>
                                <line x1="12" y1="8" x2="12" y2="12"></line>
                                <line x1="12" y1="16" x2="12.01" y2="16"></line>
                            </svg>
                        </div>
                        <h3 style={{ margin: '0 0 10px 0', color: '#111' }}>Unlink Course?</h3>
                        <p style={{ color: '#666', fontSize: '0.9em', lineHeight: '1.5', marginBottom: '24px' }}>
                            Are you sure you want to request unlinking <strong>{confirmUnlinkCourse}</strong>? This will be sent to the admin for approval.
                        </p>
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <button onClick={() => setConfirmUnlinkCourse(null)} style={{ flex: 1, padding: '11px', backgroundColor: '#ffffff', color: '#333', border: '1px solid #ddd', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif" }}>Cancel</button>
                            <button onClick={() => { removeCourse(confirmUnlinkCourse); setConfirmUnlinkCourse(null); }} style={{ flex: 1, padding: '11px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif" }}>Yes, Unlink</button>
                        </div>
                    </div>
                </div>
            )}

            {isBrowseCoursesOpen && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100 }}>
                    <div style={{ backgroundColor: '#ffffff', padding: '30px', borderRadius: '16px', width: '90%', maxWidth: '480px', maxHeight: '80vh', display: 'flex', flexDirection: 'column', boxShadow: '0 10px 30px rgba(0,0,0,0.2)', boxSizing: 'border-box' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                            <h3 style={{ margin: 0, color: '#111' }}>Browse Courses</h3>
                            <span onClick={() => setIsBrowseCoursesOpen(false)} style={{ cursor: 'pointer', fontSize: '1.5em', color: '#999', lineHeight: '1' }}>&times;</span>
                        </div>
                        <input
                            type="text"
                            placeholder="Search by name or code..."
                            value={courseSearchQuery}
                            onChange={(e) => setCourseSearchQuery(e.target.value)}
                            style={{ padding: '10px 12px', borderRadius: '8px', border: '1px solid #ddd', backgroundColor: '#f9fafb', color: '#111', fontFamily: "'Space Grotesk', sans-serif", marginBottom: '12px', fontSize: '0.9em' }}
                            autoFocus
                        />
                        <div style={{ overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            {allCourses
                                .filter(c => {
                                    const q = courseSearchQuery.toLowerCase();
                                    return c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q);
                                })
                                .map(course => {
                                    const fullName = `${course.code}: ${course.name}`;
                                    const alreadyLinked = profile.linkedCourses.includes(fullName);
                                    const alreadyPending = myRequests.some(r => r.course === fullName && r.type === 'link' && r.status === 'pending');
                                    return (
                                        <div key={course.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 14px', backgroundColor: '#f9fafb', borderRadius: '10px', border: '1px solid #eaeaea' }}>
                                            <div>
                                                <div style={{ fontWeight: 'bold', color: '#111', fontSize: '0.9em' }}>{course.name}</div>
                                                <div style={{ color: accentColor, fontSize: '0.82em', fontWeight: '500' }}>{course.code}</div>
                                            </div>
                                            {alreadyLinked ? (
                                                <span style={{ fontSize: '0.78em', color: '#10B981', fontWeight: 'bold', backgroundColor: 'rgba(16,185,129,0.1)', padding: '4px 10px', borderRadius: '8px' }}>Linked</span>
                                            ) : alreadyPending ? (
                                                <span style={{ fontSize: '0.78em', color: '#d97706', fontWeight: 'bold', backgroundColor: 'rgba(217,119,6,0.1)', padding: '4px 10px', borderRadius: '8px' }}>Pending</span>
                                            ) : (
                                                <button onClick={() => {
                                                    const trimmedCourse = fullName;
                                                    const existingRequests = JSON.parse(localStorage.getItem('guc_course_requests')) || [];
                                                    const alreadyRequested = existingRequests.some(r => r.instructorEmail === user?.email && r.course === trimmedCourse && r.status === 'pending');
                                                    if (alreadyRequested) { setNotification({ message: 'You already have a pending request for this course.', isError: true }); setIsBrowseCoursesOpen(false); return; }
                                                    const newRequest = { id: Date.now(), instructorEmail: user?.email, instructorName: displayName, course: trimmedCourse, type: 'link', status: 'pending' };
                                                    existingRequests.push(newRequest);
                                                    localStorage.setItem('guc_course_requests', JSON.stringify(existingRequests));
                                                    addAdminNotification(`${displayName} has requested to link to course: ${trimmedCourse}`);
                                                    setNotification({ message: 'Link request sent to admin for approval.', isError: false });
                                                    setTimeout(() => setNotification(null), 4000);
                                                    setIsBrowseCoursesOpen(false);
                                                }} style={{ padding: '6px 14px', backgroundColor: accentColor, color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.82em', fontFamily: "'Space Grotesk', sans-serif" }}>
                                                    Add
                                                </button>
                                            )}
                                        </div>
                                    );
                                })}
                            {allCourses.filter(c => { const q = courseSearchQuery.toLowerCase(); return c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q); }).length === 0 && (
                                <p style={{ textAlign: 'center', color: '#999', fontStyle: 'italic', margin: '20px 0' }}>No courses match your search.</p>
                            )}
                        </div>
                        <button onClick={() => setIsBrowseCoursesOpen(false)} style={{ marginTop: '16px', padding: '11px', backgroundColor: '#ffffff', color: '#333', border: '1px solid #ddd', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontFamily: "'Space Grotesk', sans-serif" }}>
                            Close
                        </button>
                    </div>
                </div>
            )}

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