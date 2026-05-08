import React, { useState, useEffect } from 'react';

function Notifications({ user, onBack }) {
    const [notifications, setNotifications] = useState([]);

    const D = {
        black: '#0C0C0C', black2: '#141414', black3: '#1C1C1C',
        border: '#303030', gold: '#C9A84C',
        white: '#F9F6EE', muted: '#888070', muted2: '#5A554A',
        green: '#4CAF76', red: '#D94F4F',
        fontDisplay: "'Lora', Georgia, serif",
        fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
        radius: '14px', radiusLg: '20px',
    };

    const typeColors = {
        'Course Request': { bg: 'rgba(201,168,76,0.1)', color: '#C9A84C', border: 'rgba(201,168,76,0.25)' },
        'Project Flagged': { bg: 'rgba(217,79,79,0.1)', color: '#D94F4F', border: 'rgba(217,79,79,0.25)' },
        'Internship': { bg: 'rgba(76,175,118,0.1)', color: '#4CAF76', border: 'rgba(76,175,118,0.25)' },
        'Message': { bg: 'rgba(99,102,241,0.1)', color: '#6366F1', border: 'rgba(99,102,241,0.25)' },
    };

    useEffect(() => {
        loadNotifications();
    }, [user]);

   const loadNotifications = () => {
    if (!user) return;

    // Load preferences
    const stored = JSON.parse(localStorage.getItem('guc_notif_prefs')) || {};
    const myPrefs = stored[user.email] || {};
    const allEnabled = myPrefs.allEnabled !== false;
    const typePrefs = myPrefs.types || {};

    const all = JSON.parse(localStorage.getItem('guc_notifications')) || [];
    let mine = all
        .filter(n => n.role === user.role)
        .sort((a, b) => new Date(b.date) - new Date(a.date));

    // If all notifications disabled, show empty
    if (!allEnabled) {
        setNotifications([]);
        return;
    }

    // Filter by disabled types
    mine = mine.filter(n => typePrefs[n.type] !== false);
    setNotifications(mine);
};

    const handleToggleRead = (id) => {
        const all = JSON.parse(localStorage.getItem('guc_notifications')) || [];
        const updated = all.map(n =>
            n.id === id ? { ...n, isRead: !n.isRead } : n
        );
        localStorage.setItem('guc_notifications', JSON.stringify(updated));
        loadNotifications();
    };

    const handleMarkAllRead = () => {
        const all = JSON.parse(localStorage.getItem('guc_notifications')) || [];
        const updated = all.map(n =>
            n.role === user.role ? { ...n, isRead: true } : n
        );
        localStorage.setItem('guc_notifications', JSON.stringify(updated));
        loadNotifications();
    };

    const unreadCount = notifications.filter(n => !n.isRead).length;

    return (
        <div style={{ padding: '40px 20px', display: 'flex', justifyContent: 'center', fontFamily: D.fontBody, backgroundColor: D.black, minHeight: '100vh' }}>
            <div style={{ width: '100%', maxWidth: '900px' }}>

                {/* Header */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '30px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                        <button onClick={onBack} style={{ background: 'none', border: 'none', cursor: 'pointer', color: D.muted, fontFamily: D.fontBody, fontSize: '0.95em', fontWeight: 700 }}>
                            ← Back
                        </button>
                        <h2 style={{ margin: 0, color: D.white }}>Notifications</h2>
                        {unreadCount > 0 && (
                            <span style={{ backgroundColor: D.red, color: 'white', borderRadius: '12px', padding: '2px 10px', fontSize: '0.8em', fontWeight: 700 }}>
                                {unreadCount} unread
                            </span>
                        )}
                    </div>
                    {unreadCount > 0 && (
                        <button onClick={handleMarkAllRead} style={{ padding: '8px 16px', backgroundColor: 'transparent', color: D.gold, border: `1px solid ${D.gold}`, borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontSize: '0.85em', fontFamily: D.fontBody }}>
                            Mark all as read
                        </button>
                    )}
                </div>

                {/* Notifications List */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {notifications.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '60px', color: D.muted, fontStyle: 'italic', backgroundColor: D.black2, borderRadius: D.radiusLg, border: `1px solid ${D.border}` }}>
                            No notifications yet.
                        </div>
                    ) : (
                        notifications.map(n => {
                            const typeStyle = typeColors[n.type] || typeColors['Message'];
                            return (
                                <div key={n.id} style={{ padding: '16px 20px', borderRadius: D.radiusLg, border: `1px solid ${n.isRead ? D.border : 'rgba(201,168,76,0.2)'}`, backgroundColor: n.isRead ? D.black2 : 'rgba(201,168,76,0.03)', borderLeft: `4px solid ${n.isRead ? D.border : D.gold}`, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '15px' }}>

                                    {/* Left side */}
                                    <div style={{ flex: 1 }}>
                                        {/* Type badge */}
                                        <span style={{ display: 'inline-block', fontSize: '0.72em', fontWeight: 700, padding: '3px 10px', borderRadius: '10px', marginBottom: '8px', backgroundColor: typeStyle.bg, color: typeStyle.color, border: `1px solid ${typeStyle.border}` }}>
                                            {n.type}
                                        </span>
                                        <p style={{ margin: '0 0 6px 0', color: n.isRead ? D.muted : D.white, fontSize: '0.9em', lineHeight: '1.5', fontWeight: n.isRead ? 400 : 600 }}>
                                            {n.message}
                                        </p>
                                        <p style={{ margin: 0, color: D.muted2, fontSize: '0.78em' }}>{n.date}</p>
                                    </div>

                                    {/* Right side - toggle button */}
                                    <button onClick={() => handleToggleRead(n.id)} style={{ padding: '6px 12px', backgroundColor: 'transparent', color: n.isRead ? D.gold : D.muted, border: `1px solid ${n.isRead ? D.gold : D.border}`, borderRadius: '8px', cursor: 'pointer', fontWeight: 700, fontSize: '0.78em', fontFamily: D.fontBody, whiteSpace: 'nowrap', flexShrink: 0 }}>
                                        {n.isRead ? 'Mark Unread' : 'Mark Read'}
                                    </button>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>
        </div>
    );
}

export default Notifications;