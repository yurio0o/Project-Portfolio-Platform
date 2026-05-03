import React, { useState, useEffect } from 'react';

function Notifications({ user, onBack, setCurrentView }) {
    const accentColor = '#6366F1';
    const [notifications, setNotifications] = useState([]);

    useEffect(() => {
        const all = JSON.parse(localStorage.getItem('guc_notifications')) || [];
        const mine = all.filter(n => n.role === user.role);
        setNotifications(mine);
    }, [user.role]);

    const handleToggleRead = (id) => {
        const all = JSON.parse(localStorage.getItem('guc_notifications')) || [];
        const updated = all.map(n =>
            n.id === id ? { ...n, isRead: !n.isRead } : n
        );
        localStorage.setItem('guc_notifications', JSON.stringify(updated));
        
        const mine = updated.filter(n => n.role === user.role);
        setNotifications(mine);
    };

    const handleMarkAllRead = () => {
        const all = JSON.parse(localStorage.getItem('guc_notifications')) || [];
        const updated = all.map(n =>
            n.role === user.role ? { ...n, isRead: true } : n
        );
        localStorage.setItem('guc_notifications', JSON.stringify(updated));
        
        const mine = updated.filter(n => n.role === user.role);
        setNotifications(mine);
    };

    const unreadCount = notifications.filter(n => !n.isRead).length;

    return (
        <div style={{ padding: '40px 20px', display: 'flex', justifyContent: 'center', fontFamily: "'Space Grotesk', sans-serif" }}>
            <div style={{ width: '100%', maxWidth: '700px' }}>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '30px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                        <button onClick={onBack} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#666', fontFamily: "'Space Grotesk', sans-serif", fontSize: '0.95em', fontWeight: 'bold' }}>
                            ← Back
                        </button>
                        <h2 style={{ margin: 0, color: '#111' }}>Notifications</h2>
                        {unreadCount > 0 && (
                            <span style={{ backgroundColor: accentColor, color: 'white', borderRadius: '12px', padding: '2px 10px', fontSize: '0.8em', fontWeight: 'bold' }}>
                                {unreadCount} unread
                            </span>
                        )}
                    </div>
                    {unreadCount > 0 && (
                        <button onClick={handleMarkAllRead} style={{ padding: '8px 16px', backgroundColor: 'transparent', color: accentColor, border: `1px solid ${accentColor}`, borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.85em', fontFamily: "'Space Grotesk', sans-serif" }}>
                            Mark all as read
                        </button>
                    )}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {notifications.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '60px', color: '#999', fontStyle: 'italic', backgroundColor: '#fff', borderRadius: '16px', border: '1px solid #eaeaea' }}>
                            No notifications yet.
                        </div>
                    ) : (
                        notifications.map((n) => (
                            <div 
                                key={n.id} 
                                onClick={() => {
                                    if (n.isPrivateMessage) {
                                        handleToggleRead(n.id); // Mark read
                                        setCurrentView('messaging'); // Route to chat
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
                                    transition: '0.2s'
                                }}
                                onMouseEnter={(e) => {
                                    if(n.isPrivateMessage) e.currentTarget.style.transform = 'translateY(-2px)';
                                }}
                                onMouseLeave={(e) => {
                                    if(n.isPrivateMessage) e.currentTarget.style.transform = 'translateY(0)';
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