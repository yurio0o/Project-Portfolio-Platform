import React, { useState, useEffect } from 'react';

function SavedItems({ user, onBack, setCurrentView, setSearchSelectedProject, setViewedInstructor, lightMode = false }) {
    const [activeTab, setActiveTab] = useState('projects');
    const [savedProjects, setSavedProjects] = useState([]);
    const [savedPortfolios, setSavedPortfolios] = useState([]);

    const D = lightMode ? {
        black: '#F7F4ED', black2: '#FFFFFF', black3: '#EFF0E8',
        border: '#DEDAD0', gold: '#A67C1E',
        white: '#1A1714', muted: '#6E6659', muted2: '#ABA498',
        green: '#1A6B3C', red: '#C0392B',
        fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
        radius: '14px', radiusLg: '20px',
    } : {
        black: '#0C0C0C', black2: '#141414', black3: '#1C1C1C',
        border: '#303030', gold: '#C9A84C',
        white: '#F9F6EE', muted: '#888070', muted2: '#5A554A',
        green: '#4CAF76', red: '#D94F4F',
        fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
        radius: '14px', radiusLg: '20px',
    };

    useEffect(() => { loadSaved(); }, [user]);

    const loadSaved = () => {
        const allUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
        const me = allUsers.find(u => u.email === user?.email);
        setSavedProjects(me?.savedProjects || []);
        setSavedPortfolios(me?.savedPortfolios || []);
    };

    const removeProject = (projectId, ownerEmail) => {
        const allUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
        const updated = allUsers.map(u => {
            if (u.email !== user.email) return u;
            return { ...u, savedProjects: (u.savedProjects || []).filter(p => !(p.projectId === projectId && p.ownerEmail === ownerEmail)) };
        });
        localStorage.setItem('guc_users', JSON.stringify(updated));
        loadSaved();
    };

    const removePortfolio = (ownerEmail) => {
        const allUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
        const updated = allUsers.map(u => {
            if (u.email !== user.email) return u;
            return { ...u, savedPortfolios: (u.savedPortfolios || []).filter(p => p.ownerEmail !== ownerEmail) };
        });
        localStorage.setItem('guc_users', JSON.stringify(updated));
        loadSaved();
    };

    const handleViewProject = (item) => {
        if (setSearchSelectedProject) setSearchSelectedProject({ projectId: item.projectId, ownerEmail: item.ownerEmail });
        setCurrentView('public-project-detail');
    };

    const handleViewPortfolio = (item) => {
        const allUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
        const portfolioUser = allUsers.find(u => u.email === item.ownerEmail);
        if (portfolioUser && setViewedInstructor) {
            setViewedInstructor(portfolioUser);
            setCurrentView('public-instructor-profile');
        }
    };

    const tabs = [
        { key: 'projects', label: 'Projects', count: savedProjects.length },
        { key: 'portfolios', label: 'Portfolios', count: savedPortfolios.length },
    ];

    // Bookmark icon
    const BookmarkFilled = () => (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
        </svg>
    );

    return (
        <div style={{ padding: '40px 20px', display: 'flex', justifyContent: 'center', fontFamily: D.fontBody, backgroundColor: D.black, minHeight: '100vh' }}>
            <div style={{ width: '100%', maxWidth: '700px' }}>

                {/* Header */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '30px' }}>
                    <button onClick={onBack} style={{ background: 'none', border: 'none', cursor: 'pointer', color: D.muted, fontFamily: D.fontBody, fontSize: '0.95em', fontWeight: 700 }}>
                        ← Back
                    </button>
                    <h2 style={{ margin: 0, color: D.white }}>Saved Items</h2>
                </div>

                {/* Browser-style tabs */}
                <div style={{ display: 'flex', borderBottom: `2px solid ${D.border}`, marginBottom: '24px', gap: '4px' }}>
                    {tabs.map(tab => (
                        <button
                            key={tab.key}
                            onClick={() => setActiveTab(tab.key)}
                            style={{
                                padding: '10px 20px',
                                border: 'none',
                                borderBottom: activeTab === tab.key ? `3px solid ${D.gold}` : '3px solid transparent',
                                backgroundColor: activeTab === tab.key ? 'rgba(201,168,76,0.06)' : 'transparent',
                                color: activeTab === tab.key ? D.gold : D.muted,
                                fontWeight: activeTab === tab.key ? 700 : 500,
                                fontFamily: D.fontBody,
                                cursor: 'pointer',
                                fontSize: '0.9rem',
                                marginBottom: '-2px',
                                borderRadius: `${D.radius} ${D.radius} 0 0`,
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                transition: 'all 0.15s'
                            }}
                        >
                            {tab.label}
                            <span style={{
                                fontSize: '0.72em', fontWeight: 700,
                                backgroundColor: activeTab === tab.key ? 'rgba(201,168,76,0.15)' : D.black3,
                                color: activeTab === tab.key ? D.gold : D.muted2,
                                padding: '2px 8px', borderRadius: '10px'
                            }}>
                                {tab.count}
                            </span>
                        </button>
                    ))}
                </div>

                {/* Projects Tab */}
                {activeTab === 'projects' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {savedProjects.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '60px', color: D.muted, fontStyle: 'italic', backgroundColor: D.black2, borderRadius: D.radiusLg, border: `1px solid ${D.border}` }}>
                                No saved projects yet. Browse projects and click the bookmark icon to save them.
                            </div>
                        ) : (
                            savedProjects.map((item, i) => (
                                <div key={i} style={{ padding: '18px 20px', borderRadius: D.radiusLg, border: `1px solid ${D.border}`, backgroundColor: D.black2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '15px' }}>
                                    <div style={{ flex: 1 }}>
                                        <p style={{ margin: '0 0 4px 0', fontWeight: 700, color: D.white, fontSize: '0.95em' }}>{item.title}</p>
                                        <p style={{ margin: '0 0 4px 0', color: D.muted, fontSize: '0.82em' }}>by {item.author}</p>
                                        {item.course && (
                                            <span style={{ fontSize: '0.72em', backgroundColor: 'rgba(201,168,76,0.1)', color: D.gold, padding: '2px 8px', borderRadius: '8px', fontWeight: 700 }}>
                                                {item.course}
                                            </span>
                                        )}
                                    </div>
                                    <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
                                        <button onClick={() => handleViewProject(item)} style={{ padding: '7px 14px', backgroundColor: 'transparent', color: D.gold, border: `1px solid ${D.gold}`, borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontSize: '0.82em', fontFamily: D.fontBody }}>
                                            View
                                        </button>
                                        <button onClick={() => removeProject(item.projectId, item.ownerEmail)} style={{ padding: '7px 10px', backgroundColor: 'transparent', color: D.red, border: `1px solid rgba(217,79,79,0.4)`, borderRadius: D.radius, cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                                            <BookmarkFilled />
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                )}

                {/* Portfolios Tab */}
                {activeTab === 'portfolios' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {savedPortfolios.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '60px', color: D.muted, fontStyle: 'italic', backgroundColor: D.black2, borderRadius: D.radiusLg, border: `1px solid ${D.border}` }}>
                                No saved portfolios yet. Browse projects or instructors and click the bookmark icon to save portfolios.
                            </div>
                        ) : (
                            savedPortfolios.map((item, i) => (
                                <div key={i} style={{ padding: '18px 20px', borderRadius: D.radiusLg, border: `1px solid ${D.border}`, backgroundColor: D.black2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '15px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1 }}>
                                        <div style={{ width: '44px', height: '44px', borderRadius: '50%', backgroundColor: 'rgba(201,168,76,0.1)', border: `1px solid rgba(201,168,76,0.25)`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: D.gold, flexShrink: 0 }}>
                                            <span style={{ fontWeight: 700, fontSize: '1rem' }}>{(item.name || '?').charAt(0).toUpperCase()}</span>
                                        </div>
                                        <div>
                                            <p style={{ margin: '0 0 3px 0', fontWeight: 700, color: D.white, fontSize: '0.95em' }}>{item.name}</p>
                                            <p style={{ margin: 0, color: D.muted, fontSize: '0.82em' }}>{item.ownerEmail}</p>
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
                                        <button onClick={() => handleViewPortfolio(item)} style={{ padding: '7px 14px', backgroundColor: 'transparent', color: D.gold, border: `1px solid ${D.gold}`, borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontSize: '0.82em', fontFamily: D.fontBody }}>
                                            View
                                        </button>
                                        <button onClick={() => removePortfolio(item.ownerEmail)} style={{ padding: '7px 10px', backgroundColor: 'transparent', color: D.red, border: `1px solid rgba(217,79,79,0.4)`, borderRadius: D.radius, cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                                            <BookmarkFilled />
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

export default SavedItems;