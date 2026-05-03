import React, { useState, useEffect } from 'react';

function Navbar({ user, setCurrentView, currentView }) {
    const accentColor = '#6366F1';
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [recentNotifications, setRecentNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);

    // Load notifications whenever user changes
    useEffect(() => {
        if (!user) return;
        initializeNotifications(user.role);
        loadNotifications(user.role);
    }, [user, currentView]);

    // Seed dummy notifications if none exist yet
    const initializeNotifications = (role) => {
        const existing = JSON.parse(localStorage.getItem('guc_notifications')) || [];
        
        const dummyNotifications = [
            // Admin notifications
            { id: 1, message: 'A new employer "TechCorp" has applied to the platform.', role: 'Administrator', isRead: false, date: '2024-05-01' },
            { id: 2, message: 'Employer "StartupX" application is pending review.', role: 'Administrator', isRead: false, date: '2024-05-02' },
            { id: 3, message: 'A new instructor account was created.', role: 'Administrator', isRead: true, date: '2024-05-03' },

            // Student notifications
            { id: 101, message: 'You have received 1 private message.', role: 'Student', isRead: false, date: new Date().toISOString().split('T')[0], isPrivateMessage: true },
            { id: 4, message: 'Your project "AI Traffic Optimizer" received a new comment.', role: 'Student', isRead: false, date: '2024-05-01' },
            { id: 5, message: 'New internship posted by "Google Egypt".', role: 'Student', isRead: false, date: '2024-05-02' },
            { id: 6, message: 'Your profile was viewed by an employer.', role: 'Student', isRead: true, date: '2024-05-03' },

            // Instructor notifications
            { id: 102, message: 'You have received 1 private message.', role: 'Course Instructor', isRead: false, date: new Date().toISOString().split('T')[0], isPrivateMessage: true },
            { id: 7, message: 'Your link request to "CSEN401" has been approved.', role: 'Course Instructor', isRead: false, date: '2024-05-01' },
            { id: 8, message: 'A student submitted a new project in your course.', role: 'Course Instructor', isRead: false, date: '2024-05-02' },
            { id: 9, message: 'Your unlink request has been received.', role: 'Course Instructor', isRead: true, date: '2024-05-03' },

            // Employer notifications
            { id: 103, message: 'You have received 1 private message.', role: 'Employer', isRead: false, date: new Date().toISOString().split('T')[0], isPrivateMessage: true },
            { id: 10, message: 'Your company application is under review.', role: 'Employer', isRead: false, date: '2024-05-01' },
            { id: 11, message: 'Your internship posting has been approved.', role: 'Employer', isRead: false, date: '2024-05-02' },
            { id: 12, message: 'A student applied to your internship.', role: 'Employer', isRead: true, date: '2024-05-03' },
        ];

        // Only seed if no notifications exist yet
        if (existing.length === 0) {
            localStorage.setItem('guc_notifications', JSON.stringify(dummyNotifications));
        }
    };

    const loadNotifications = (role) => {
        const all = JSON.parse(localStorage.getItem('guc_notifications')) || [];
        const mine = all.filter(n => n.role === role);
        setRecentNotifications(mine.slice(0, 4)); // Increased to 4 to show the PM and others
        
        // Exact calculation of unread messages (no artificial inflation)
        setUnreadCount(mine.filter(n => !n.isRead).length); 
    };

    const markAsReadAndNavigate = (notificationId, targetView) => {
        const all = JSON.parse(localStorage.getItem('guc_notifications')) || [];
        const updated = all.map(n => n.id === notificationId ? { ...n, isRead: true } : n);
        localStorage.setItem('guc_notifications', JSON.stringify(updated));
        
        loadNotifications(user.role); // Refresh local counts
        setIsDropdownOpen(false);
        setCurrentView(targetView);
    };

    return (
        <nav style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 40px', backgroundColor: '#ffffff', borderBottom: '1px solid #eaeaea', fontFamily: "'Space Grotesk', sans-serif", position: 'relative', zIndex: 100 }}>

            {/* Brand */}
            <div style={{ fontSize: '1.5em', fontWeight: 'bold', color: '#222', cursor: 'pointer' }} onClick={() => setCurrentView('home')}>
                GUC <span style={{ fontWeight: 'normal', color: '#888' }}>Portfolio</span>
            </div>

            {/* Navigation Links */}
            <div style={{ display: 'flex', gap: '30px', alignItems: 'center' }}>
                {[
                    { label: 'Home', view: 'home' },
                    { label: 'Projects', view: 'projects' },
                    { label: 'Instructors', view: 'instructors' },
                ].map(({ label, view }) => {
                    const isActive = currentView === view;
                    return (
                        <span key={view} onClick={() => setCurrentView(view)} style={{ color: isActive ? accentColor : '#555', cursor: 'pointer', fontWeight: isActive ? 'bold' : '500', padding: '6px 12px', borderRadius: '8px', backgroundColor: isActive ? 'rgba(99,102,241,0.08)' : 'transparent', border: isActive ? '1px solid rgba(99,102,241,0.2)' : '1px solid transparent', transition: 'all 0.2s' }}
                            onMouseOver={(e) => { if (!isActive) e.currentTarget.style.color = '#000'; }}
                            onMouseOut={(e) => { if (!isActive) e.currentTarget.style.color = '#555'; }}
                        >
                            {label}
                        </span>
                    );
                })}

                {user && user.role === 'Employer' && (
                    <span onClick={() => setCurrentView('manage-internships')} style={{ color: currentView === 'manage-internships' ? accentColor : '#555', cursor: 'pointer', fontWeight: currentView === 'manage-internships' ? 'bold' : '500', padding: '6px 12px', borderRadius: '8px', backgroundColor: currentView === 'manage-internships' ? 'rgba(99,102,241,0.08)' : 'transparent', border: currentView === 'manage-internships' ? '1px solid rgba(99,102,241,0.2)' : '1px solid transparent', transition: 'all 0.2s' }}>
                        My Jobs
                    </span>
                )}

                {/* Bell Icon - only shows when logged in */}
                {user && (
                    <div style={{ position: 'relative' }}>
                        
                        <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
                            <div onClick={() => { setIsDropdownOpen(!isDropdownOpen); }} style={{ position: 'relative', cursor: 'pointer', padding: '6px 8px', borderRadius: '8px', color: isDropdownOpen ? accentColor : '#555', backgroundColor: isDropdownOpen ? 'rgba(99,102,241,0.08)' : 'transparent', border: isDropdownOpen ? '1px solid rgba(99,102,241,0.2)' : '1px solid transparent', transition: 'all 0.2s', display: 'flex', alignItems: 'center' }}>
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
                                    <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
                                </svg>
                                
                                {/* Dynamic Unread badge */}
                                {unreadCount > 0 && (
                                    <span style={{ position: 'absolute', top: '2px', right: '2px', width: '16px', height: '16px', backgroundColor: '#dc3545', borderRadius: '50%', fontSize: '0.65em', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                                        {unreadCount}
                                    </span>
                                )}
                            </div>

                            <div onClick={() => setIsDropdownOpen(!isDropdownOpen)} style={{ cursor: 'pointer', padding: '6px 4px', color: '#555', display: 'flex', alignItems: 'center', borderRadius: '6px', transition: 'all 0.2s' }}
                                onMouseOver={(e) => e.currentTarget.style.color = '#000'}
                                onMouseOut={(e) => e.currentTarget.style.color = '#555'}
                            >
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ transform: isDropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }}>
                                    <polyline points="6 9 12 15 18 9"></polyline>
                                </svg>
                            </div>
                        </div>

                        {/* Dropdown */}
                        {isDropdownOpen && (
                            <div style={{ position: 'absolute', top: '45px', right: '0', width: '380px', backgroundColor: '#ffffff', borderRadius: '12px', boxShadow: '0 8px 30px rgba(0,0,0,0.12)', border: '1px solid #eaeaea', zIndex: 200 }}>
                                
                                <div style={{ padding: '15px 20px', borderBottom: '1px solid #eaeaea', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ fontWeight: 'bold', color: '#111', fontSize: '0.95em' }}>Recent Notifications</span>
                                    {unreadCount > 0 && (
                                        <span style={{ backgroundColor: 'rgba(99,102,241,0.1)', color: accentColor, borderRadius: '10px', padding: '2px 8px', fontSize: '0.75em', fontWeight: 'bold' }}>
                                            {unreadCount} unread
                                        </span>
                                    )}
                                </div>

                                <div style={{ maxHeight: '350px', overflowY: 'auto' }}>
                                    {recentNotifications.length === 0 ? (
                                        <p style={{ textAlign: 'center', color: '#999', fontStyle: 'italic', padding: '20px' }}>No notifications yet.</p>
                                    ) : (
                                        recentNotifications.map(n => (
                                            n.isPrivateMessage ? (
                                                <div 
                                                    key={n.id}
                                                    onClick={() => markAsReadAndNavigate(n.id, 'messaging')}
                                                    style={{ padding: '16px 20px', borderBottom: '1px solid #eaeaea', display: 'flex', gap: '15px', cursor: 'pointer', backgroundColor: n.isRead ? '#fff' : '#f8fafc', borderLeft: `3px solid ${n.isRead ? 'transparent' : accentColor}`, transition: '0.2s' }}
                                                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f1f5f9'}
                                                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = n.isRead ? '#fff' : '#f8fafc'}
                                                >
                                                    <div style={{ fontSize: '1.4em', lineHeight: '1' }}>💬</div>
                                                    <div>
                                                        <p style={{ margin: '0 0 6px 0', color: '#111', fontSize: '0.95em', fontWeight: n.isRead ? 'normal' : 'bold' }}>
                                                            {n.message}
                                                        </p>
                                                        <p style={{ margin: 0, color: '#999', fontSize: '0.85em' }}>{n.date}</p>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div key={n.id} style={{ padding: '16px 20px', borderBottom: '1px solid #eaeaea', display: 'flex', gap: '15px', backgroundColor: n.isRead ? '#fff' : '#fafafa', borderLeft: `3px solid ${n.isRead ? 'transparent' : accentColor}` }}>
                                                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: n.isRead ? '#cbd5e1' : accentColor, marginTop: '6px', flexShrink: 0 }}></div>
                                                    <div>
                                                        <p style={{ margin: '0 0 6px 0', color: '#555', fontSize: '0.95em', fontWeight: n.isRead ? 'normal' : 'bold' }}>{n.message}</p>
                                                        <p style={{ margin: 0, color: '#999', fontSize: '0.85em' }}>{n.date}</p>
                                                    </div>
                                                </div>
                                            )
                                        ))
                                    )}
                                </div>

                                <div style={{ padding: '16px 20px', textAlign: 'center', borderTop: '1px solid #eaeaea', backgroundColor: '#fff', cursor: 'pointer' }}
                                     onClick={() => { setCurrentView('notifications'); setIsDropdownOpen(false); }}
                                     onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f9fafb'}
                                     onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#fff'}
                                >
                                    <span style={{ color: accentColor, fontWeight: 'bold', fontSize: '0.95em' }}>
                                        View all notifications →
                                    </span>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Profile / Login */}
                {user ? (
                    <span onClick={() => setCurrentView('profile')} style={{ color: currentView === 'profile' ? accentColor : '#555', cursor: 'pointer', fontWeight: currentView === 'profile' ? 'bold' : '500', padding: '6px 12px', borderRadius: '8px', backgroundColor: currentView === 'profile' ? 'rgba(99,102,241,0.08)' : 'transparent', border: currentView === 'profile' ? '1px solid rgba(99,102,241,0.2)' : '1px solid transparent', transition: 'all 0.2s' }}>
                        My Profile
                    </span>
                ) : (
                    <span onClick={() => setCurrentView('login')} style={{ color: currentView === 'login' ? '#4f46e5' : accentColor, cursor: 'pointer', fontWeight: 'bold', padding: '6px 12px', borderRadius: '8px', backgroundColor: currentView === 'login' ? 'rgba(99,102,241,0.08)' : 'transparent', border: currentView === 'login' ? '1px solid rgba(99,102,241,0.2)' : '1px solid transparent', transition: 'all 0.2s' }}>
                        Login
                    </span>
                )}
            </div>
        </nav>
    );
}

export default Navbar;