import React, { useState, useEffect } from 'react';

function Notifications({ user, onBack, setCurrentView }) {
    const accentColor = '#6366F1';
    const [notifications, setNotifications] = useState([]);
    const [isMuted, setIsMuted] = useState(false);

    useEffect(() => {
        const all = JSON.parse(localStorage.getItem('guc_notifications')) || [];
        const mine = all.filter(n => n.targetEmail === user.email || (n.role === user.role && !n.targetEmail));
        mine.sort((a, b) => b.id - a.id);
        setNotifications(mine);

        const existingUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
        const currentUser = existingUsers.find(u => u.email === user.email);
        if (currentUser && currentUser.notificationsMuted) {
            setIsMuted(true);
        }
    }, [user]);

    const handleToggleMute = () => {
        const newMuteState = !isMuted;
        setIsMuted(newMuteState);

        const existingUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
        const updatedUsers = existingUsers.map(u =>
            u.email === user.email ? { ...u, notificationsMuted: newMuteState } : u
        );
        localStorage.setItem('guc_users', JSON.stringify(updatedUsers));
    };

    const handleToggleRead = (id) => {
        const all = JSON.parse(localStorage.getItem('guc_notifications')) || [];
        const updated = all.map(n =>
            n.id === id ? { ...n, isRead: !n.isRead } : n
        );
        localStorage.setItem('guc_notifications', JSON.stringify(updated));

        const mine = updated.filter(n => n.targetEmail === user.email || (n.role === user.role && !n.targetEmail));
        mine.sort((a, b) => b.id - a.id);
        setNotifications(mine);
    };

    const handleMarkAllRead = () => {
        const all = JSON.parse(localStorage.getItem('guc_notifications')) || [];
        const updated = all.map(n =>
            (n.targetEmail === user.email || (n.role === user.role && !n.targetEmail)) ? { ...n, isRead: true } : n
        );
        localStorage.setItem('guc_notifications', JSON.stringify(updated));

        const mine = updated.filter(n => n.targetEmail === user.email || (n.role === user.role && !n.targetEmail));
        mine.sort((a, b) => b.id - a.id);
        setNotifications(mine);
    };

    const unreadCount = notifications.filter(n => !n.isRead).length;

    return (
        <div style={{ padding: '40px 20px', display: 'flex', justifyContent: 'center', fontFamily: "'Space Grotesk', sans-serif" }}>
            <div style={{ width: '100%', maxWidth: '700px' }}>

                {/* Header & Mute Toggle */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '30px', flexWrap: 'wrap', gap: '15px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                        <button onClick={onBack} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#666', fontFamily: "'Space Grotesk', sans-serif", fontSize: '0.95em', fontWeight: 'bold', padding: 0 }}>
                            ← Back
                        </button>
                        <h2 style={{ margin: 0, color: '#111' }}>Notifications</h2>
                        {!isMuted && unreadCount > 0 && (
                            <span style={{ backgroundColor: accentColor, color: 'white', borderRadius: '12px', padding: '2px 10px', fontSize: '0.8em', fontWeight: 'bold' }}>
                                {unreadCount} unread
                            </span>
                        )}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.9em', color: '#555', fontWeight: 'bold' }}>
                            <div style={{ position: 'relative', width: '40px', height: '22px', backgroundColor: isMuted ? '#dc3545' : '#e2e8f0', borderRadius: '20px', transition: '0.3s' }}>
                                <div style={{ position: 'absolute', top: '3px', left: isMuted ? '21px' : '3px', width: '16px', height: '16px', backgroundColor: 'white', borderRadius: '50%', transition: '0.3s', boxShadow: '0 2px 4px rgba(0,0,0,0.2)' }} />
                            </div>
                            <input type="checkbox" checked={isMuted} onChange={handleToggleMute} style={{ display: 'none' }} />
                            Mute All
                        </label>

                        {!isMuted && unreadCount > 0 && (
                            <button onClick={handleMarkAllRead} style={{ padding: '8px 16px', backgroundColor: 'transparent', color: accentColor, border: `1px solid ${accentColor}`, borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.85em', fontFamily: "'Space Grotesk', sans-serif" }}>
                                Mark all as read
                            </button>
                        )}
                    </div>
                </div>

                {isMuted && (
                    <div style={{ backgroundColor: '#fff3cd', color: '#856404', padding: '12px 20px', borderRadius: '12px', marginBottom: '20px', border: '1px solid #ffeeba', fontSize: '0.9em', fontWeight: '500' }}>
                        🔕 Notifications are currently muted. You will not receive new alerts or see unread badges.
                    </div>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', opacity: isMuted ? 0.6 : 1, pointerEvents: isMuted ? 'none' : 'auto' }}>
                    {notifications.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '60px', color: '#999', fontStyle: 'italic', backgroundColor: '#fff', borderRadius: '16px', border: '1px solid #eaeaea' }}>
                            No notifications yet.
                        </div>
                    ) : (
                        notifications.map((n) => (
                            <div
                                key={n.id}
                                onClick={() => {
                                    if (n.isPrivateMessage && setCurrentView) {
                                        handleToggleRead(n.id);
                                        setCurrentView('messaging');
                                    }
                                }}
                                style={{
                                    padding: '20px',
                                    borderRadius: '12px',
                                    border: '1px solid #eaeaea',
                                    backgroundColor: n.isRead ? '#f9fafb' : '#ffffff',
                                    borderLeft: `4px solid ${n.isRead ? '#eaeaea' : accentColor}`,
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    gap: '15px',
                                    cursor: n.isPrivateMessage ? 'pointer' : 'default',
                                    transition: '0.2s',
                                    boxShadow: n.isRead ? 'none' : '0 4px 12px rgba(0,0,0,0.03)'
                                }}
                            >
                                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                                    {n.isPrivateMessage ? (
                                        <div style={{ fontSize: '1.2em', marginTop: '2px' }}>💬</div>
                                    ) : (
                                        <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: n.isRead ? '#ddd' : accentColor, marginTop: '5px', flexShrink: 0 }} />
                                    )}
                                    <div>
                                        <p style={{ margin: '0 0 5px 0', color: n.isRead ? '#666' : '#111', fontWeight: n.isRead ? 'normal' : 'bold', fontSize: '0.95em' }}>
                                            {n.message}
                                        </p>
                                        <p style={{ margin: 0, color: '#999', fontSize: '0.8em' }}>{n.date}</p>
                                    </div>
                                </div>
                                {!n.isPrivateMessage && (
                                    <button onClick={(e) => { e.stopPropagation(); handleToggleRead(n.id); }} style={{ padding: '6px 12px', backgroundColor: 'transparent', color: n.isRead ? accentColor : '#666', border: `1px solid ${n.isRead ? accentColor : '#ddd'}`, borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.78em', fontFamily: "'Space Grotesk', sans-serif", whiteSpace: 'nowrap', flexShrink: 0 }}>
                                        {n.isRead ? 'Mark Unread' : 'Mark Read'}
                                    </button>
                                )}
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}

export default Notifications;
