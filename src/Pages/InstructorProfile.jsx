import React, { useState } from 'react';

function InstructorProfile({ user, onLogout, setCurrentView }) {
    const [profile, setProfile] = useState(() => {
        const existingUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
        const currentUser = existingUsers.find(u => u.email === user?.email);
        return currentUser?.profileData || {
            biography: '',
            researchInterests: '',
            education: '',
            linkedCourses: ['Bachelor Project']
        };
    });

   const [isConfirmDeleteOpen, setIsConfirmDeleteOpen] = useState(false);

    const [newCourseInput, setNewCourseInput] = useState('');
    const [isBrowseCoursesOpen, setIsBrowseCoursesOpen] = useState(false);
    const [courseSearchQuery, setCourseSearchQuery] = useState('');
    const [confirmUnlinkCourse, setConfirmUnlinkCourse] = useState(null);

    // Edit modals
    const [isEditBioOpen, setIsEditBioOpen] = useState(false);
    const [isEditEducationOpen, setIsEditEducationOpen] = useState(false);
    const [isEditResearchOpen, setIsEditResearchOpen] = useState(false);
    const [isEditCoursesOpen, setIsEditCoursesOpen] = useState(false);

    // Temp edit values
    const [tempBio, setTempBio] = useState('');
    const [tempEducation, setTempEducation] = useState('');
    const [tempResearch, setTempResearch] = useState('');

    const [successMessage, setSuccessMessage] = useState('');
    const [notification, setNotification] = useState(() => {
        const reqs = JSON.parse(localStorage.getItem('guc_course_requests')) || [];
        const unseen = reqs.filter(r => r.instructorEmail === user?.email && r.status === 'rejected' && !r.seenByInstructor);
        if (unseen.length === 0) return null;
        const updated = reqs.map(r => unseen.find(u => u.id === r.id) ? { ...r, seenByInstructor: true } : r);
        localStorage.setItem('guc_course_requests', JSON.stringify(updated));
        const names = unseen.map(r => `• ${r.course} (${r.type})`).join('\n');
        return { message: `Admin rejected the following requests:\n${names}`, isError: true, autoDismiss: true };
    });

    React.useEffect(() => {
        if (notification?.autoDismiss) {
            const t = setTimeout(() => setNotification(null), 5000);
            return () => clearTimeout(t);
        }
    }, []);

    const allCourses = JSON.parse(localStorage.getItem('guc_courses')) || [];
    const courseRequests = JSON.parse(localStorage.getItem('guc_course_requests')) || [];
    const myRequests = courseRequests.filter(r => r.instructorEmail === user?.email);

    const displayEmail = user?.email || 'instructor@guc.edu.eg';
    const existingUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
    const currentUserData = existingUsers.find(u => u.email === user?.email);
    const baseName = currentUserData?.firstName && currentUserData?.lastName
        ? `${currentUserData.firstName} ${currentUserData.lastName}`
        : displayEmail.split('@')[0].split('.').map(word => word ? word.charAt(0).toUpperCase() + word.slice(1) : '').join(' ');
    const displayName = `Dr. ${baseName}`;
    const accentColor = '#0056b3';

    const D = {
        black: '#0C0C0C', black2: '#141414', black3: '#1C1C1C',
        border: '#303030', gold: '#C9A84C',
        white: '#F9F6EE', muted: '#888070', muted2: '#5A554A',
        green: '#4CAF76', red: '#D94F4F',
        fontDisplay: "'Lora', Georgia, serif",
        fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
        radius: '14px', radiusLg: '20px',
    };

    const saveToStorage = (updatedProfile) => {
        const existingUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
        const updatedUsers = existingUsers.map(u =>
            u.email === user.email ? { ...u, profileData: updatedProfile } : u
        );
        localStorage.setItem('guc_users', JSON.stringify(updatedUsers));
    };

    const showSuccess = (msg) => {
        setSuccessMessage(msg);
        setTimeout(() => setSuccessMessage(''), 3000);
    };

    const removeCourse = (courseName) => {
        if (courseName === 'Bachelor Project') return;
        const existingRequests = JSON.parse(localStorage.getItem('guc_course_requests')) || [];
        const alreadyRequested = existingRequests.some(r => r.instructorEmail === user?.email && r.course === courseName && r.type === 'unlink' && r.status === 'pending');
        if (alreadyRequested) { setNotification({ message: 'You already have a pending unlink request for this course.', isError: true }); return; }
        const newRequest = { id: Date.now(), instructorEmail: user?.email, instructorName: displayName, course: courseName, type: 'unlink', status: 'pending' };
        existingRequests.push(newRequest);
        localStorage.setItem('guc_course_requests', JSON.stringify(existingRequests));
        setNotification({ message: 'Unlink request sent to admin for approval.', isError: false });
        setTimeout(() => setNotification(null), 4000);
    };

    const executeDelete = () => {
        const clearedProfile = { biography: '', researchInterests: '', education: '', linkedCourses: ['Bachelor Project'] };
        setProfile(clearedProfile);
        saveToStorage(clearedProfile);
        setIsConfirmDeleteOpen(false);
        showSuccess('Profile information removed.');
    };

    const removePic = () => {
        const updatedProfile = { ...profile, profilePic: null };
        setProfile(updatedProfile);
        saveToStorage(updatedProfile);
    };

    const handleLogout = () => { if (onLogout) onLogout(); else window.location.reload(); };

    const sectionCard = (title, content, onEdit) => (
        <div style={{ backgroundColor: D.black2, borderRadius: D.radius, border: `1px solid ${D.border}`, padding: '20px 24px', marginBottom: '16px', boxShadow: '0 2px 12px rgba(0,0,0,0.2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: content ? '12px' : '0' }}>
                <h3 style={{ margin: 0, fontSize: '1em', fontWeight: 700, color: D.white, fontFamily: D.fontBody }}>{title}</h3>
                <span onClick={onEdit} style={{ cursor: 'pointer', color: D.muted, padding: '4px', borderRadius: '6px', display: 'flex', alignItems: 'center' }}
                    onMouseEnter={e => { e.currentTarget.style.backgroundColor = D.black3; e.currentTarget.style.color = D.gold; }}
                    onMouseLeave={e => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = D.muted; }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                    </svg>
                </span>
            </div>
            {content}
        </div>
    );

    const editModal = (title, onClose, onSave, children) => (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100 }}>
            <div style={{ backgroundColor: D.black2, padding: '30px', borderRadius: D.radiusLg, borderTop: `3px solid ${D.gold}`, width: '90%', maxWidth: '480px', boxShadow: '0 20px 60px rgba(0,0,0,0.5)', boxSizing: 'border-box', border: `1px solid ${D.border}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                    <h3 style={{ margin: 0, color: D.white, fontFamily: D.fontBody }}>{title}</h3>
                    <span onClick={onClose} style={{ cursor: 'pointer', fontSize: '1.5em', color: D.muted }}>&times;</span>
                </div>
                {children}
                <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                    <button onClick={onClose} style={{ flex: 1, padding: '11px', backgroundColor: 'transparent', color: D.muted, border: `1px solid ${D.border}`, borderRadius: D.radius, cursor: 'pointer', fontWeight: 500, fontFamily: D.fontBody }}>Cancel</button>
                    <button onClick={onSave} style={{ flex: 1, padding: '11px', backgroundColor: D.gold, color: D.black, border: 'none', borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody }}>Save</button>
                </div>
            </div>
        </div>
    );

    const inputStyle = { width: '100%', padding: '11px', borderRadius: D.radius, border: `1px solid ${D.border}`, backgroundColor: D.black3, color: D.white, fontFamily: D.fontBody, boxSizing: 'border-box', fontSize: '0.95em', outline: 'none' };
    const textareaStyle = { ...inputStyle, resize: 'vertical', minHeight: '100px' };

    const navItems = [
        { icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>, label: 'My Profile', action: () => setCurrentView('profile'), active: true },
        { icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>, label: 'Notifications', action: () => setCurrentView('notifications') },
        { icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>, label: 'Search Instructors', action: () => setCurrentView('instructors') },
        { icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect><line x1="8" y1="21" x2="16" y2="21"></line><line x1="12" y1="17" x2="12" y2="21"></line></svg>, label: 'Search Projects', action: () => setCurrentView('projects') },
        { icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>, label: 'Internships', action: () => setCurrentView('manage-internships') },
        { icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>, label: 'My Projects', action: () => setCurrentView('student-projects') },
    ];

    return (
        <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: D.black, fontFamily: D.fontBody }}>

           {/* MAIN CONTENT */}
            <div style={{ flex: 1, padding: '32px 40px', boxSizing: 'border-box', minWidth: 0 }}>

                {/* HAMBURGER BUTTON */}
                <div onClick={() => setIsSidebarOpen(true)} style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', marginBottom: '24px', width: 'fit-content' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <div style={{ width: '20px', height: '2px', backgroundColor: D.white, borderRadius: '2px' }} />
                        <div style={{ width: '20px', height: '2px', backgroundColor: D.white, borderRadius: '2px' }} />
                        <div style={{ width: '20px', height: '2px', backgroundColor: D.white, borderRadius: '2px' }} />
                    </div>
                    <span style={{ fontSize: '0.9em', fontWeight: 700, color: D.white }}>Menu</span>
                </div>

                {/* Notifications */}
                {successMessage && (
                    <div style={{ backgroundColor: 'rgba(76,175,118,0.1)', border: `1px solid ${D.green}`, color: D.green, padding: '12px 16px', borderRadius: D.radius, marginBottom: '16px', fontWeight: 700 }}>
                        {successMessage}
                    </div>
                )}
                {notification && (
                    <div style={{ backgroundColor: notification.isError ? 'rgba(217,79,79,0.1)' : 'rgba(201,168,76,0.1)', border: `1px solid ${notification.isError ? D.red : D.gold}`, color: notification.isError ? D.red : D.gold, padding: '12px 16px', borderRadius: D.radius, marginBottom: '16px', fontWeight: 700 }}>
                        {notification.message.split('\n').map((line, i) => <div key={i}>{line}</div>)}
                    </div>
                )}

               {/* PROFILE HEADER CARD */}
                <div style={{ backgroundColor: D.black2, borderRadius: D.radiusLg, border: `1px solid ${D.border}`, marginBottom: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.3)', overflow: 'hidden' }}>
                    {/* Cover */}
                    <div style={{ height: '120px', background: `linear-gradient(135deg, rgba(201,168,76,0.25) 0%, rgba(201,168,76,0.05) 100%)`, borderBottom: `1px solid ${D.border}` }} />

                    {/* Avatar & Text Container */}
                    <div style={{ padding: '0 24px 20px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>

                        {/* Photo Section */}
                        <div style={{ marginTop: '-45px', position: 'relative', marginBottom: '12px' }}>
                            <div
                                style={{ width: '90px', height: '90px', borderRadius: '50%', border: `3px solid ${D.gold}`, cursor: 'pointer', overflow: 'hidden', backgroundColor: D.black3, display: 'flex', alignItems: 'center', justifyContent: 'center', color: D.gold, position: 'relative', boxShadow: '0 4px 16px rgba(0,0,0,0.4)' }}
                                onClick={() => document.getElementById('avatarInputInstructor').click()}
                            >
                                {profile.profilePic ? (
                                    <img src={profile.profilePic} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                ) : (
                                    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                                        <circle cx="12" cy="7" r="4"></circle>
                                    </svg>
                                )}
                            </div>
                            <input id="avatarInputInstructor" type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => {
                                const file = e.target.files[0];
                                if (!file) return;
                                const reader = new FileReader();
                                reader.onloadend = () => {
                                    const updatedProfile = { ...profile, profilePic: reader.result };
                                    setProfile(updatedProfile);
                                    saveToStorage(updatedProfile);
                                };
                                reader.readAsDataURL(file);
                            }} />
                        </div>

                        {/* Name and Email Section */}
                        <div>
                            <h2 style={{ margin: '0 0 4px 0', color: D.white, fontSize: '1.4em', fontFamily: D.fontDisplay }}>{displayName}</h2>
                            <p style={{ margin: '0 0 8px 0', color: D.muted, fontSize: '0.9em' }}>{displayEmail}</p>
                            {profile.profilePic && (
                                <span onClick={removePic} style={{ fontSize: '0.8em', color: D.red, cursor: 'pointer', textDecoration: 'underline' }}>Remove photo</span>
                            )}
                        </div>
                    </div>
                </div>

                {/* LINKED COURSES CARD */}
                {sectionCard(
                    'Linked Courses',
                    <div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
                            {profile.linkedCourses.filter(c => c).map(course => {
                                const unlinkPending = myRequests.some(r => r.course === course && r.type === 'unlink' && r.status === 'pending');
                                return (
                                    <span key={course} style={{ backgroundColor: 'rgba(201,168,76,0.1)', color: D.gold, padding: '6px 14px', borderRadius: '20px', fontSize: '0.85em', fontWeight: 700, border: `1px solid rgba(201,168,76,0.3)`, display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        {course}
                                        {unlinkPending && <span style={{ fontSize: '0.75em', color: '#d97706', fontWeight: 700, backgroundColor: 'rgba(217,119,6,0.12)', border: '1px solid #d97706', borderRadius: '6px', padding: '2px 7px' }}>unlink pending</span>}
                                    </span>
                                );
                            })}
                            {myRequests.filter(r => r.type === 'link' && r.status === 'pending').map(r => (
                                <span key={r.id} style={{ backgroundColor: 'rgba(245,158,11,0.08)', color: '#d97706', padding: '6px 14px', borderRadius: '20px', fontSize: '0.85em', fontWeight: 700, border: '1px dashed #d97706', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                    {r.course} <span style={{ fontSize: '0.75em', fontWeight: 400 }}>(pending)</span>
                                </span>
                            ))}
                        </div>
                    </div>,
                    () => setIsEditCoursesOpen(true)
                )}

                {/* EDUCATIONAL BACKGROUND CARD */}
                {sectionCard(
                    'Educational Background',
                    <p style={{ margin: 0, color: profile.education ? D.muted : D.muted2, lineHeight: '1.6' }}>{profile.education || 'Not specified'}</p>,
                    () => { setTempEducation(profile.education); setIsEditEducationOpen(true); }
                )}

                {/* BIOGRAPHY CARD */}
                {sectionCard(
                    'Biography',
                    <p style={{ margin: 0, color: profile.biography ? D.muted : D.muted2, lineHeight: '1.6' }}>{profile.biography || 'Not specified'}</p>,
                    () => { setTempBio(profile.biography); setIsEditBioOpen(true); }
                )}

               {/* RESEARCH INTERESTS CARD */}
                {sectionCard(
                    'Research Interests',
                    <p style={{ margin: 0, color: profile.researchInterests ? D.muted : D.muted2, lineHeight: '1.6' }}>{profile.researchInterests || 'Not specified'}</p>,
                    () => { setTempResearch(profile.researchInterests); setIsEditResearchOpen(true); }
                )}

                {/* REMOVE PROFILE DATA */}
                <div style={{ marginTop: '40px', paddingTop: '24px', borderTop: `1px solid ${D.border}`, display: 'flex', justifyContent: 'center' }}>
                    <button
                        onClick={() => setIsConfirmDeleteOpen(true)}
                        style={{ padding: '10px 20px', backgroundColor: 'transparent', color: D.red, border: `1px solid ${D.red}`, borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontSize: '0.85em', fontFamily: D.fontBody, transition: 'all 0.2s' }}
                        onMouseEnter={e => { e.target.style.backgroundColor = 'rgba(217,79,79,0.08)'; }}
                        onMouseLeave={e => { e.target.style.backgroundColor = 'transparent'; }}
                    >
                        Remove Profile Data
                    </button>
                </div>

            </div>


            {/* EDIT BIOGRAPHY MODAL */}
            {isEditBioOpen && editModal(
                'Edit Biography',
                () => setIsEditBioOpen(false),
                () => {
                    const updated = { ...profile, biography: tempBio };
                    setProfile(updated);
                    saveToStorage(updated);
                    setIsEditBioOpen(false);
                    showSuccess('Biography updated!');
                },
                <textarea value={tempBio} onChange={e => setTempBio(e.target.value)} placeholder="Enter your academic biography..." style={textareaStyle} />
            )}

            {/* EDIT EDUCATION MODAL */}
            {isEditEducationOpen && editModal(
                'Edit Educational Background',
                () => setIsEditEducationOpen(false),
                () => {
                    const updated = { ...profile, education: tempEducation };
                    setProfile(updated);
                    saveToStorage(updated);
                    setIsEditEducationOpen(false);
                    showSuccess('Educational background updated!');
                },
                <input type="text" value={tempEducation} onChange={e => setTempEducation(e.target.value)} placeholder="e.g. Ph.D. in Computer Science" style={inputStyle} />
            )}

            {/* EDIT RESEARCH MODAL */}
            {isEditResearchOpen && editModal(
                'Edit Research Interests',
                () => setIsEditResearchOpen(false),
                () => {
                    const updated = { ...profile, researchInterests: tempResearch };
                    setProfile(updated);
                    saveToStorage(updated);
                    setIsEditResearchOpen(false);
                    showSuccess('Research interests updated!');
                },
                <textarea value={tempResearch} onChange={e => setTempResearch(e.target.value)} placeholder="e.g. AI, Data Mining, Machine Learning..." style={textareaStyle} />
            )}

            {/* EDIT COURSES MODAL */}
            {isEditCoursesOpen && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100 }}>
                    <div style={{ backgroundColor: D.black2, padding: '30px', borderRadius: D.radiusLg, borderTop: `3px solid ${D.gold}`, width: '90%', maxWidth: '500px', maxHeight: '85vh', display: 'flex', flexDirection: 'column', boxShadow: '0 20px 60px rgba(0,0,0,0.5)', boxSizing: 'border-box', border: `1px solid ${D.border}` }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                            <h3 style={{ margin: 0, color: D.white, fontFamily: D.fontBody }}>Manage Linked Courses</h3>
                            <span onClick={() => setIsEditCoursesOpen(false)} style={{ cursor: 'pointer', fontSize: '1.5em', color: D.muted }}>&times;</span>
                        </div>

                        {/* Current linked */}
                        <div style={{ marginBottom: '16px' }}>
                            <p style={{ margin: '0 0 8px 0', fontWeight: 700, fontSize: '0.88em', color: D.muted }}>Currently Linked</p>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                {profile.linkedCourses.filter(c => c).map(course => {
                                    const unlinkPending = myRequests.some(r => r.course === course && r.type === 'unlink' && r.status === 'pending');
                                    return (
                                        <span key={course} style={{ backgroundColor: 'rgba(201,168,76,0.1)', color: D.gold, padding: '5px 12px', borderRadius: '20px', fontSize: '0.82em', fontWeight: 700, border: `1px solid rgba(201,168,76,0.3)`, display: 'flex', alignItems: 'center', gap: '6px' }}>
                                            {course}
                                            {unlinkPending && <span style={{ fontSize: '0.72em', color: '#d97706', fontWeight: 700, backgroundColor: 'rgba(217,119,6,0.12)', border: '1px solid #d97706', borderRadius: '6px', padding: '1px 6px' }}>unlink pending</span>}
                                            {course !== 'Bachelor Project' && !unlinkPending && (
                                                <span onClick={() => setConfirmUnlinkCourse(course)} style={{ cursor: 'pointer', fontSize: '1.1em', lineHeight: '1', color: D.red }}>×</span>
                                            )}
                                        </span>
                                    );
                                })}
                                {myRequests.filter(r => r.type === 'link' && r.status === 'pending').map(r => (
                                    <span key={r.id} style={{ backgroundColor: 'rgba(245,158,11,0.08)', color: '#d97706', padding: '5px 12px', borderRadius: '20px', fontSize: '0.82em', fontWeight: 700, border: '1px dashed #d97706' }}>
                                        {r.course} <span style={{ fontSize: '0.75em', fontWeight: 400 }}>(pending)</span>
                                    </span>
                                ))}
                            </div>
                        </div>

                        {/* Browse available */}
                        <p style={{ margin: '0 0 8px 0', fontWeight: 700, fontSize: '0.88em', color: D.muted }}>Browse & Add Courses</p>
                        <input
                            type="text"
                            placeholder="Search by name or code..."
                            value={courseSearchQuery}
                            onChange={e => setCourseSearchQuery(e.target.value)}
                            style={{ ...inputStyle, marginBottom: '10px' }}
                            autoFocus
                        />
                        <div style={{ overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
                            {allCourses.filter(c => {
                                const q = courseSearchQuery.toLowerCase();
                                return c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q);
                            }).map(course => {
                                const fullName = `${course.code}: ${course.name}`;
                                const alreadyLinked = profile.linkedCourses.includes(fullName);
                                const alreadyPending = myRequests.some(r => r.course === fullName && r.type === 'link' && r.status === 'pending');
                                return (
                                    <div key={course.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', backgroundColor: D.black3, borderRadius: '10px', border: `1px solid ${D.border}` }}>
                                        <div>
                                            <div style={{ fontWeight: 700, color: D.white, fontSize: '0.88em' }}>{course.name}</div>
                                            <div style={{ color: D.gold, fontSize: '0.8em' }}>{course.code}</div>
                                        </div>
                                        {alreadyLinked ? (
                                            <span style={{ fontSize: '0.76em', color: D.green, fontWeight: 700, backgroundColor: 'rgba(76,175,118,0.1)', padding: '3px 10px', borderRadius: '8px' }}>Linked</span>
                                        ) : alreadyPending ? (
                                            <span style={{ fontSize: '0.76em', color: '#d97706', fontWeight: 700, backgroundColor: 'rgba(217,119,6,0.1)', padding: '3px 10px', borderRadius: '8px' }}>Pending</span>
                                        ) : (
                                            <button onClick={() => {
                                                const existingRequests = JSON.parse(localStorage.getItem('guc_course_requests')) || [];
                                                const alreadyRequested = existingRequests.some(r => r.instructorEmail === user?.email && r.course === fullName && r.status === 'pending');
                                                if (alreadyRequested) { setNotification({ message: 'You already have a pending request for this course.', isError: true }); return; }
                                                const newRequest = { id: Date.now(), instructorEmail: user?.email, instructorName: displayName, course: fullName, type: 'link', status: 'pending' };
                                                existingRequests.push(newRequest);
                                                localStorage.setItem('guc_course_requests', JSON.stringify(existingRequests));
                                                setNotification({ message: 'Link request sent to admin for approval.', isError: false });
                                                setTimeout(() => setNotification(null), 4000);
                                            }} style={{ padding: '5px 12px', backgroundColor: D.gold, color: D.black, border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 700, fontSize: '0.8em', fontFamily: D.fontBody }}>
                                                + Add
                                            </button>
                                        )}
                                    </div>
                                );
                            })}
                            {allCourses.filter(c => { const q = courseSearchQuery.toLowerCase(); return c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q); }).length === 0 && (
                                <p style={{ textAlign: 'center', color: D.muted, fontStyle: 'italic', margin: '20px 0' }}>No courses match your search.</p>
                            )}
                        </div>
                        <button onClick={() => setIsEditCoursesOpen(false)} style={{ marginTop: '16px', padding: '11px', backgroundColor: 'transparent', color: D.muted, border: `1px solid ${D.border}`, borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody }}>
                            Done
                        </button>
                    </div>
                </div>
            )}

            {/* UNLINK CONFIRM MODAL */}
            {confirmUnlinkCourse && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1200 }}>
                    <div style={{ backgroundColor: D.black2, padding: '30px', borderRadius: D.radiusLg, borderTop: `3px solid ${D.red}`, width: '90%', maxWidth: '380px', textAlign: 'center', boxShadow: '0 20px 60px rgba(0,0,0,0.5)', border: `1px solid ${D.border}` }}>
                        <div style={{ width: '52px', height: '52px', borderRadius: '50%', backgroundColor: 'rgba(217,79,79,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: D.red, margin: '0 auto 16px' }}>
                            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
                        </div>
                        <h3 style={{ margin: '0 0 10px 0', color: D.white, fontFamily: D.fontBody }}>Unlink Course?</h3>
                        <p style={{ color: D.muted, fontSize: '0.9em', lineHeight: '1.5', marginBottom: '24px' }}>
                            Are you sure you want to request unlinking <strong style={{ color: D.white }}>{confirmUnlinkCourse}</strong>? This will be sent to the admin for approval.
                        </p>
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <button onClick={() => setConfirmUnlinkCourse(null)} style={{ flex: 1, padding: '11px', backgroundColor: 'transparent', color: D.muted, border: `1px solid ${D.border}`, borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody }}>Cancel</button>
                            <button onClick={() => { removeCourse(confirmUnlinkCourse); setConfirmUnlinkCourse(null); }} style={{ flex: 1, padding: '11px', backgroundColor: D.red, color: 'white', border: 'none', borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody }}>Yes, Unlink</button>
                        </div>
                    </div>
                </div>
            )}

            {/* CONFIRM DELETE MODAL */}
            {isConfirmDeleteOpen && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1200 }}>
                    <div style={{ backgroundColor: D.black2, padding: '30px', borderRadius: D.radiusLg, borderTop: `3px solid ${D.red}`, width: '90%', maxWidth: '400px', textAlign: 'center', boxShadow: '0 20px 60px rgba(0,0,0,0.5)', border: `1px solid ${D.border}` }}>
                        <div style={{ width: '60px', height: '60px', borderRadius: '50%', backgroundColor: 'rgba(217,79,79,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: D.red, margin: '0 auto 20px' }}>
                            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M3 6h18"></path>
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                            </svg>
                        </div>
                        <h3 style={{ marginTop: 0, marginBottom: '10px', color: D.white, fontFamily: D.fontBody }}>Remove Profile Data?</h3>
                        <p style={{ color: D.muted, marginBottom: '25px', fontSize: '0.95em', lineHeight: '1.5' }}>
                            Are you sure you want to completely remove your profile information? This action cannot be undone.
                        </p>
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <button onClick={() => setIsConfirmDeleteOpen(false)} style={{ flex: 1, padding: '12px', border: `1px solid ${D.border}`, backgroundColor: 'transparent', color: D.muted, borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody }}>Cancel</button>
                            <button onClick={executeDelete} style={{ flex: 1, padding: '12px', border: 'none', backgroundColor: D.red, color: 'white', borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody }}>Remove</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default InstructorProfile;
