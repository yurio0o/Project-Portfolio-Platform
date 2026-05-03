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
            // Student notifications
            { id: 4, message: 'Your project "AI Traffic Optimizer" received a new comment.', role: 'Student', isRead: false, date: '2024-05-01' },
            { id: 5, message: 'New internship posted by "Google Egypt".', role: 'Student', isRead: false, date: '2024-05-02' },
            { id: 6, message: 'Your profile was viewed by an employer.', role: 'Student', isRead: true, date: '2024-05-03' },
            { id: 13, message: 'Your project "Smart Health Monitor" has been flagged. Reason: Contains plagiarized content from external sources.', role: 'Student', isRead: false, date: '2024-05-04' },
            { id: 14, message: 'Your project "Eco-Friendly Smart City" has been flagged. Reason: Inappropriate content detected in the project description.', role: 'Student', isRead: false, date: '2024-05-05' },

            // Instructor notifications
            { id: 7, message: 'Your link request to "CSEN401" has been approved.', role: 'Course Instructor', isRead: false, date: '2024-05-01' },
            { id: 8, message: 'A student submitted a new project in your course.', role: 'Course Instructor', isRead: false, date: '2024-05-02' },
            { id: 9, message: 'Your unlink request has been received.', role: 'Course Instructor', isRead: true, date: '2024-05-03' },

            // Employer notifications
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
        setRecentNotifications(mine.slice(0, 3)); // only show 3 in dropdown
        setUnreadCount(mine.filter(n => !n.isRead).length);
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
                        
                        {/* Bell + Arrow container */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
                            
                            {/* Bell button - goes to full notifications page */}
                            <div onClick={() => { setCurrentView('notifications'); setIsDropdownOpen(false); }} style={{ position: 'relative', cursor: 'pointer', padding: '6px 8px', borderRadius: '8px', color: currentView === 'notifications' ? accentColor : '#555', backgroundColor: currentView === 'notifications' ? 'rgba(99,102,241,0.08)' : 'transparent', border: currentView === 'notifications' ? '1px solid rgba(99,102,241,0.2)' : '1px solid transparent', transition: 'all 0.2s', display: 'flex', alignItems: 'center' }}>
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
                                    <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
                                </svg>
                                {/* Unread badge */}
                                {unreadCount > 0 && (
                                    <span style={{ position: 'absolute', top: '2px', right: '2px', width: '16px', height: '16px', backgroundColor: '#dc3545', borderRadius: '50%', fontSize: '0.65em', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                                        {unreadCount}
                                    </span>
                                )}
                            </div>

                            {/* Arrow button - opens dropdown */}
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
                                
                                {/* Dropdown header */}
                                <div style={{ padding: '15px 20px', borderBottom: '1px solid #eaeaea', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ fontWeight: 'bold', color: '#111', fontSize: '0.95em' }}>Recent Notifications</span>
                                    {unreadCount > 0 && (
                                        <span style={{ backgroundColor: 'rgba(99,102,241,0.1)', color: accentColor, borderRadius: '10px', padding: '2px 8px', fontSize: '0.75em', fontWeight: 'bold' }}>
                                            {unreadCount} unread
                                        </span>
                                    )}
                                </div>

                                {/* Dropdown notifications */}
                                <div style={{ maxHeight: '280px', overflowY: 'auto' }}>
                                    {recentNotifications.length === 0 ? (
                                        <p style={{ textAlign: 'center', color: '#999', fontStyle: 'italic', padding: '20px' }}>No notifications yet.</p>
                                    ) : (
                                        recentNotifications.map(n => (
                                            <div key={n.id} style={{ padding: '10px 20px', borderBottom: '1px solid #f5f5f5', backgroundColor: n.isRead ? '#fafafa' : '#fff', borderLeft: `3px solid ${n.isRead ? 'transparent' : accentColor}` }}>
                                              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                                                <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: n.isRead ? '#ddd' : accentColor, flexShrink: 0 }} />
                                                 <div style={{ textAlign: 'left' }}>
                                                    <p style={{ margin: '0 0 2px 0', fontSize: '0.83em', color: n.isRead ? '#666' : '#111', fontWeight: n.isRead ? 'normal' : 'bold', lineHeight: '1.3' }}>{n.message}</p>
                                                     <p style={{ margin: 0, fontSize: '0.73em', color: '#999' }}>{n.date}</p>
                                                  </div>
                                               </div>
                                          </div>
                                        ))
                                    )}
                                </div>

                                {/* View all link */}
                                <div style={{ padding: '12px 20px', textAlign: 'center', borderTop: '1px solid #eaeaea' }}>
                                    <span onClick={() => { setCurrentView('notifications'); setIsDropdownOpen(false); }} style={{ color: accentColor, fontWeight: 'bold', cursor: 'pointer', fontSize: '0.9em' }}>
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