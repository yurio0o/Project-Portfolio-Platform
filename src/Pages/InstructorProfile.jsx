import React, { useState, useEffect } from 'react';

function InstructorProfile({ user, onLogout, setCurrentView, lightMode = false }) {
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

    const [courseSearchQuery, setCourseSearchQuery] = useState('');
    const [confirmUnlinkCourse, setConfirmUnlinkCourse] = useState(null);

    // New Inline Edit State
    const [editingField, setEditingField] = useState(null);
    const [draftValue, setDraftValue] = useState('');
    const [isEditCoursesOpen, setIsEditCoursesOpen] = useState(false);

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

    useEffect(() => {
        if (notification?.autoDismiss) {
            const t = setTimeout(() => setNotification(null), 5000);
            return () => clearTimeout(t);
        }
    }, [notification]);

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

   const D = lightMode ? {
        black: '#F7F4ED', black2: '#FFFFFF', black3: '#EFF0E8',
        border: '#DEDAD0', gold: '#A67C1E',
        white: '#1A1714', muted: '#6E6659', muted2: '#ABA498',
        green: '#1A6B3C', red: '#B91C1C',
        fontDisplay: "'Lora', Georgia, serif",
        fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
        radius: '14px', radiusLg: '20px',
    } : {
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

    const startEdit = (field, value) => { setEditingField(field); setDraftValue(value || ''); };
    const cancelEdit = () => { setEditingField(null); setDraftValue(''); };
    const saveField = () => {
        const updated = { ...profile, [editingField]: draftValue };
        setProfile(updated);
        saveToStorage(updated);
        setEditingField(null);
        setDraftValue('');
        showSuccess('Saved.');
    };

    const PencilIcon = () => (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
        </svg>
    );

    const inputStyle = { width: '100%', padding: '11px', borderRadius: D.radius, border: `1px solid ${D.border}`, backgroundColor: D.black3, color: D.white, fontFamily: D.fontBody, boxSizing: 'border-box', fontSize: '0.95em', outline: 'none' };
    const textareaStyle = { ...inputStyle, resize: 'vertical', minHeight: '100px' };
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
                                style={{ position: 'relative', width: '88px', height: '88px', cursor: 'pointer', borderRadius: '18px', border: `3px solid ${lightMode ? '#F7F4ED' : '#0C0C0C'}` }}
                                onClick={() => document.getElementById('avatarInputInstructor').click()}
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
                            {profile.profilePic && (
                                <span onClick={removePic} style={{ display: 'block', marginTop: '5px', fontSize: '0.72rem', color: D.red, cursor: 'pointer', textDecoration: 'underline', textAlign: 'center' }}>
                                    Remove
                                </span>
                            )}
                        </div>
                    </div>
                    <button onClick={handleLogout} style={{ marginTop: '16px', background: 'none', border: 'none', color: D.muted, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody, fontSize: '0.85rem' }} onMouseEnter={e => e.currentTarget.style.color = D.white} onMouseLeave={e => e.currentTarget.style.color = D.muted}>Log Out</button>
                </div>

                {/* ── NAME + EMAIL ── */}
                <div style={{ marginTop: '18px' }}>
                    <h1 style={{ margin: 0, fontFamily: D.fontDisplay, fontWeight: 700, fontSize: '1.75rem', color: D.white }}>
                        {displayName}
                    </h1>
                    <p style={{ margin: '6px 0 0', color: D.muted, fontSize: '0.9rem' }}>{displayEmail}</p>
                </div>

                {/* Alerts */}
                {successMessage && (
                    <div style={{ marginTop: '16px', padding: '11px 16px', borderRadius: D.radius, backgroundColor: 'rgba(76,175,118,0.1)', border: '1px solid rgba(76,175,118,0.3)', color: D.green, fontWeight: 600, fontSize: '0.88rem' }}>
                        {successMessage}
                    </div>
                )}
                {notification && (
                    <div style={{ marginTop: '16px', padding: '11px 16px', borderRadius: D.radius, backgroundColor: notification.isError ? 'rgba(217,79,79,0.1)' : 'rgba(201,168,76,0.1)', border: `1px solid ${notification.isError ? 'rgba(217,79,79,0.3)' : 'rgba(201,168,76,0.3)'}`, color: notification.isError ? D.red : D.gold, fontWeight: 600, fontSize: '0.88rem' }}>
                        {notification.message.split('\n').map((line, i) => <div key={i}>{line}</div>)}
                    </div>
                )}

                <div style={{ height: '1px', backgroundColor: D.border, margin: '28px 0' }} />

                {/* ── ACADEMIC BACKGROUND ── */}
                <section style={{ marginBottom: '32px' }}>
                    <h3 style={{ margin: '0 0 4px', fontFamily: D.fontDisplay, fontWeight: 600, fontSize: '1.1rem', color: D.white }}>Academic Background</h3>
                    <div style={{ ...rowStyle, borderBottom: 'none' }}>
                        <div style={rowLabelStyle}>Education</div>
                        <div style={{ flex: 1 }}>
                            {editingField === 'education' ? (
                                <>
                                    <input type="text" value={draftValue} onChange={e => setDraftValue(e.target.value)} placeholder="e.g. Ph.D. in Computer Science" style={inputStyle} />
                                    {saveCancelRow()}
                                </>
                            ) : (
                                <span style={{ color: profile.education ? D.white : D.muted2, fontSize: '0.92rem' }}>{profile.education || 'Not specified'}</span>
                            )}
                        </div>
                        {editingField !== 'education' && (
                            <button onClick={() => startEdit('education', profile.education)} style={pencilBtnStyle} onMouseEnter={e => e.currentTarget.style.color = D.gold} onMouseLeave={e => e.currentTarget.style.color = D.muted}><PencilIcon /></button>
                        )}
                    </div>
                </section>

                <div style={{ height: '1px', backgroundColor: D.border, marginBottom: '28px' }} />

                {/* ── ABOUT SECTION ── */}
                <section style={{ marginBottom: '32px' }}>
                    <h3 style={{ margin: '0 0 4px', fontFamily: D.fontDisplay, fontWeight: 600, fontSize: '1.1rem', color: D.white }}>About</h3>

                    {/* Biography */}
                    <div style={rowStyle}>
                        <div style={rowLabelStyle}>Biography</div>
                        <div style={{ flex: 1 }}>
                            {editingField === 'biography' ? (
                                <>
                                    <textarea value={draftValue} onChange={e => setDraftValue(e.target.value)} placeholder="Enter your academic biography..." style={textareaStyle} />
                                    {saveCancelRow()}
                                </>
                            ) : (
                                <p style={{ margin: 0, color: profile.biography ? D.white : D.muted2, fontSize: '0.92rem', lineHeight: '1.6' }}>{profile.biography || 'Not specified'}</p>
                            )}
                        </div>
                        {editingField !== 'biography' && (
                            <button onClick={() => startEdit('biography', profile.biography)} style={pencilBtnStyle} onMouseEnter={e => e.currentTarget.style.color = D.gold} onMouseLeave={e => e.currentTarget.style.color = D.muted}><PencilIcon /></button>
                        )}
                    </div>

                    {/* Research Interests */}
                    <div style={{ ...rowStyle, borderBottom: 'none' }}>
                        <div style={rowLabelStyle}>Research Interests</div>
                        <div style={{ flex: 1 }}>
                            {editingField === 'researchInterests' ? (
                                <>
                                    <textarea value={draftValue} onChange={e => setDraftValue(e.target.value)} placeholder="e.g. AI, Data Mining, Machine Learning..." style={textareaStyle} />
                                    {saveCancelRow()}
                                </>
                            ) : (
                                <p style={{ margin: 0, color: profile.researchInterests ? D.white : D.muted2, fontSize: '0.92rem', lineHeight: '1.6' }}>{profile.researchInterests || 'Not specified'}</p>
                            )}
                        </div>
                        {editingField !== 'researchInterests' && (
                            <button onClick={() => startEdit('researchInterests', profile.researchInterests)} style={pencilBtnStyle} onMouseEnter={e => e.currentTarget.style.color = D.gold} onMouseLeave={e => e.currentTarget.style.color = D.muted}><PencilIcon /></button>
                        )}
                    </div>
                </section>

                <div style={{ height: '1px', backgroundColor: D.border, marginBottom: '28px' }} />

                {/* ── LINKED COURSES ── */}
                <section style={{ marginBottom: '32px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                        <h3 style={{ margin: 0, fontFamily: D.fontDisplay, fontWeight: 600, fontSize: '1.1rem', color: D.white }}>Linked Courses</h3>
                        <button onClick={() => setIsEditCoursesOpen(true)} style={pencilBtnStyle} onMouseEnter={e => e.currentTarget.style.color = D.gold} onMouseLeave={e => e.currentTarget.style.color = D.muted}><PencilIcon /></button>
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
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
                </section>

                {/* Danger zone */}
                <div style={{ marginTop: '32px', paddingTop: '24px', borderTop: `1px solid ${D.border}` }}>
                    <button
                        onClick={() => setIsConfirmDeleteOpen(true)}
                        style={{ padding: '10px 22px', backgroundColor: 'transparent', color: D.red, border: `1px solid ${D.red}`, borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody, fontSize: '0.88rem', transition: '0.15s' }}
                        onMouseEnter={e => e.currentTarget.style.backgroundColor = 'rgba(217,79,79,0.08)'}
                        onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
                    >
                        Remove Profile Data
                    </button>
                </div>
            </div>

            {/* ── EDIT COURSES MODAL ── */}
            {isEditCoursesOpen && (
                <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100 }}>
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

            {/* ── UNLINK CONFIRM MODAL ── */}
            {confirmUnlinkCourse && (
                <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1200 }}>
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

            {/* ── CONFIRM DELETE MODAL ── */}
            {isConfirmDeleteOpen && (
                <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1200 }}>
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