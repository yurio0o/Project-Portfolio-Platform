import React, { useState, useEffect } from 'react';

const getTheme = (light) => light ? {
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

const getTypeColors = (light) => ({
    'Course Request': {
        bg: light ? 'rgba(166,124,30,0.1)' : 'rgba(201,168,76,0.1)',
        color: light ? '#A67C1E' : '#C9A84C',
        border: light ? 'rgba(166,124,30,0.25)' : 'rgba(201,168,76,0.25)',
    },
    'Project Flagged': {
        bg: light ? 'rgba(185,28,28,0.08)' : 'rgba(217,79,79,0.1)',
        color: light ? '#B91C1C' : '#D94F4F',
        border: light ? 'rgba(185,28,28,0.2)' : 'rgba(217,79,79,0.25)',
    },
    'Internship': {
        bg: light ? 'rgba(26,107,60,0.08)' : 'rgba(76,175,118,0.1)',
        color: light ? '#1A6B3C' : '#4CAF76',
        border: light ? 'rgba(26,107,60,0.2)' : 'rgba(76,175,118,0.25)',
    },
    'Message': {
        bg: light ? 'rgba(99,102,241,0.08)' : 'rgba(99,102,241,0.1)',
        color: '#6366F1',
        border: light ? 'rgba(99,102,241,0.2)' : 'rgba(99,102,241,0.25)',
    },
});

function Notifications({ user, onBack, lightMode = false }) {
    const [notifications, setNotifications] = useState([]);
    const D = getTheme(lightMode);
    const typeColors = getTypeColors(lightMode);

    useEffect(() => {
        loadNotifications();
    }, [user]);

    const loadNotifications = () => {
        if (!user) return;

        const stored = JSON.parse(localStorage.getItem('guc_notif_prefs')) || {};
        const myPrefs = stored[user.email] || {};
        const allEnabled = myPrefs.allEnabled !== false;
        const typePrefs = myPrefs.types || {};

        const all = JSON.parse(localStorage.getItem('guc_notifications')) || [];
        let mine = all
            .filter(n => n.role === user.role)
            .sort((a, b) => new Date(b.date) - new Date(a.date));

        if (!allEnabled) {
            setNotifications([]);
            return;
        }

        mine = mine.filter(n => typePrefs[n.type] !== false);
        setNotifications(mine);
    };

    const handleToggleRead = (id) => {
        const all = JSON.parse(localStorage.getItem('guc_notifications')) || [];
        const updated = all.map(n => n.id === id ? { ...n, isRead: !n.isRead } : n);
        localStorage.setItem('guc_notifications', JSON.stringify(updated));
        loadNotifications();
    };

    const handleMarkAllRead = () => {
        const all = JSON.parse(localStorage.getItem('guc_notifications')) || [];
        const updated = all.map(n => n.role === user.role ? { ...n, isRead: true } : n);
        localStorage.setItem('guc_notifications', JSON.stringify(updated));
        loadNotifications();
    };

    const unreadCount = notifications.filter(n => !n.isRead).length;

    return (
        <div style={{ padding: '40px 26px', display: 'flex', justifyContent: 'center', fontFamily: D.fontBody, backgroundColor: D.black, minHeight: '100vh' }}>
            <div style={{ width: '100%', maxWidth: '720px' }}>

                {/* ── Header ── */}
                <div style={{ marginBottom: '32px' }}>
                    <div style={{ width: '36px', height: '2px', backgroundColor: D.gold, marginBottom: '14px' }} />
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                            <h2 style={{ margin: 0, color: D.white, fontFamily: D.fontDisplay, fontWeight: 600, fontSize: '1.6rem' }}>
                                Notifications
                            </h2>
                            {unreadCount > 0 && (
                                <span style={{ backgroundColor: D.red, color: 'white', borderRadius: '12px', padding: '2px 10px', fontSize: '0.75rem', fontWeight: 700 }}>
                                    {unreadCount} unread
                                </span>
                            )}
                        </div>
                        {unreadCount > 0 && (
                            <button
                                onClick={handleMarkAllRead}
                                style={{ padding: '8px 16px', backgroundColor: 'transparent', color: D.gold, border: `1px solid ${D.gold}`, borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontSize: '0.83rem', fontFamily: D.fontBody }}
                                onMouseEnter={e => e.currentTarget.style.backgroundColor = lightMode ? 'rgba(166,124,30,0.08)' : 'rgba(201,168,76,0.08)'}
                                onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
                            >
                                Mark all as read
                            </button>
                        )}
                    </div>
                    <p style={{ margin: '6px 0 0', color: D.muted, fontSize: '0.88rem' }}>
                        Updates and alerts for your account
                    </p>
                </div>

                {/* ── Notification List ── */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {notifications.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '64px 30px', color: D.muted, backgroundColor: D.black2, borderRadius: D.radiusLg, border: `1px solid ${D.border}` }}>
                            <div style={{ width: '52px', height: '52px', borderRadius: '50%', backgroundColor: lightMode ? 'rgba(110,102,89,0.1)' : 'rgba(136,128,112,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px', color: D.muted }}>
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                                    <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
                                </svg>
                            </div>
                            <p style={{ margin: 0, fontSize: '0.92rem', fontWeight: 500 }}>No notifications yet</p>
                            <p style={{ margin: '5px 0 0', fontSize: '0.82rem', color: lightMode ? '#ABA498' : D.muted2 }}>You're all caught up</p>
                        </div>
                    ) : (
                        notifications.map(n => {
                            const typeStyle = typeColors[n.type] || typeColors['Message'];
                            const isUnread = !n.isRead;
                            return (
                                <div
                                    key={n.id}
                                    style={{
                                        padding: '16px 20px',
                                        borderRadius: D.radiusLg,
                                        border: `1px solid ${isUnread ? (lightMode ? 'rgba(166,124,30,0.22)' : 'rgba(201,168,76,0.2)') : D.border}`,
                                        backgroundColor: isUnread
                                            ? (lightMode ? 'rgba(166,124,30,0.04)' : 'rgba(201,168,76,0.03)')
                                            : D.black2,
                                        borderLeft: `4px solid ${isUnread ? D.gold : D.border}`,
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'flex-start',
                                        gap: '16px',
                                        transition: 'border-color 0.15s',
                                    }}
                                >
                                    {/* Left */}
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <span style={{ display: 'inline-block', fontSize: '0.7rem', fontWeight: 700, padding: '3px 10px', borderRadius: '10px', marginBottom: '8px', backgroundColor: typeStyle.bg, color: typeStyle.color, border: `1px solid ${typeStyle.border}`, letterSpacing: '0.02em' }}>
                                            {n.type}
                                        </span>
                                        <p style={{ margin: '0 0 5px', color: isUnread ? D.white : D.muted, fontSize: '0.88rem', lineHeight: 1.55, fontWeight: isUnread ? 600 : 400 }}>
                                            {n.message}
                                        </p>
                                        <p style={{ margin: 0, color: lightMode ? '#ABA498' : D.muted2, fontSize: '0.76rem' }}>{n.date}</p>
                                    </div>

                                    {/* Toggle read button */}
                                    <button
                                        onClick={() => handleToggleRead(n.id)}
                                        style={{ padding: '6px 13px', backgroundColor: 'transparent', color: isUnread ? D.muted : D.gold, border: `1px solid ${isUnread ? D.border : D.gold}`, borderRadius: '8px', cursor: 'pointer', fontWeight: 700, fontSize: '0.76rem', fontFamily: D.fontBody, whiteSpace: 'nowrap', flexShrink: 0, transition: 'all 0.15s' }}
                                        onMouseEnter={e => { e.currentTarget.style.borderColor = D.gold; e.currentTarget.style.color = D.gold; }}
                                        onMouseLeave={e => { e.currentTarget.style.borderColor = isUnread ? D.border : D.gold; e.currentTarget.style.color = isUnread ? D.muted : D.gold; }}
                                    >
                                        {isUnread ? 'Mark read' : 'Mark unread'}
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
