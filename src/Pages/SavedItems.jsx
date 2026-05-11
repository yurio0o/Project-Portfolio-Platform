import React, { useState, useEffect } from 'react';


function SavedItems({ user, onBack, setCurrentView, setSearchSelectedProject, setViewedInstructor, lightMode = false }) {
    const [activeTab, setActiveTab] = useState('projects');
    const [savedProjects, setSavedProjects] = useState([]);
    const [savedPortfolios, setSavedPortfolios] = useState([]);
    const [hoveredIndex, setHoveredIndex] = useState(null);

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

    const removeProject = (e, projectId, ownerEmail) => {
        e.stopPropagation(); // Prevents clicking the bookmark from opening the project card
        const allUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
        const updated = allUsers.map(u => {
            if (u.email !== user.email) return u;
            return { ...u, savedProjects: (u.savedProjects || []).filter(p => !(p.projectId === projectId && p.ownerEmail === ownerEmail)) };
        });
        localStorage.setItem('guc_users', JSON.stringify(updated));
        loadSaved();
    };

    const removePortfolio = (e, ownerEmail) => {
        e.stopPropagation(); // Prevents clicking the bookmark from opening the portfolio card
        const allUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
        const updated = allUsers.map(u => {
            if (u.email !== user.email) return u;
            return { ...u, savedPortfolios: (u.savedPortfolios || []).filter(p => p.ownerEmail !== ownerEmail) };
        });
        localStorage.setItem('guc_users', JSON.stringify(updated));
        loadSaved();
    };

const HARDCODED_PROJECTS = [
        { id: 'rec-1', title: 'AI-Powered Resume Analyzer', author: 'Omar Tariq', authorEmail: 'omar.tariq@student.guc.edu.eg', authorAvatar: 'https://i.pravatar.cc/150?u=omartariq', course: 'Bachelor Project', description: 'An intelligent system that parses resumes using NLP to extract skills, experience, and education, matching them against job descriptions with a percentage fit score.', programmingLanguages: 'Python, React, NLP, TensorFlow', tags: ['Python', 'React', 'NLP', 'TensorFlow'], createdAt: '2026-04-15T10:00:00Z', githubLink: 'https://github.com/omartariq/resume-analyzer', avgRating: 4.9, ratingCount: 8, collaborators: [], instructorFeedback: [{ instructorEmail: 'dr.slim@guc.edu.eg', instructorName: 'Dr. Slim', comment: 'Excellent work on the NLP pipeline. The resume matching accuracy is impressive and the UI is clean and intuitive. Minor suggestion: add more edge case handling for non-standard resume formats.', updatedAt: '2026-04-20T10:00:00Z' }], visibility: 'public', isMock: true },
        { id: 'rec-2', title: 'FinTech Crypto Dashboard', author: 'Salma Youssef', authorEmail: 'salma.youssef@student.guc.edu.eg', authorAvatar: 'https://i.pravatar.cc/150?u=salmayoussef', course: 'Web Development', description: 'A real-time cryptocurrency tracking dashboard featuring live candlestick charts, portfolio management, and predictive market alerts using WebSockets.', programmingLanguages: 'JavaScript, Node.js, Tailwind, D3.js', tags: ['JavaScript', 'Node.js', 'Tailwind', 'WebSockets'], createdAt: '2026-05-01T14:30:00Z', githubLink: 'https://github.com/salma/crypto-dash', avgRating: 4.8, ratingCount: 5, collaborators: [], instructorFeedback: [{ instructorEmail: 'dr.milena@guc.edu.eg', instructorName: 'Dr. Milena', comment: 'Very well-structured dashboard with real-time data updates. The predictive analytics feature shows strong understanding of financial data. Consider adding more detailed error handling for API failures.', updatedAt: '2026-05-05T09:30:00Z' }], visibility: 'public', isMock: true },
        { id: 'rec-3', title: 'Cloud Data Pipeline Engine', author: 'Youssef Ahmed', authorEmail: 'youssef.ahmed@student.guc.edu.eg', authorAvatar: 'https://i.pravatar.cc/150?u=youssefahmed', course: 'Data Engineering', description: 'A scalable ETL pipeline built on AWS ingesting massive datasets, transforming them using Apache Spark, and loading into Redshift for analytics.', programmingLanguages: 'Python, AWS, Spark, SQL', tags: ['Python', 'AWS', 'Spark', 'ETL'], createdAt: '2026-03-22T09:15:00Z', githubLink: 'https://github.com/youssefa/data-pipeline', avgRating: 4.7, ratingCount: 12, collaborators: [], instructorFeedback: [{ instructorEmail: 'dr.amr@guc.edu.eg', instructorName: 'Dr. Amr', comment: 'Exceptional work on the ETL architecture. The cluster successfully handled heavy data streams without bottlenecking. Suggest implementing automated dead-letter queues to isolate corrupted payloads.', updatedAt: '2026-03-25T11:00:00Z' }], visibility: 'public', isMock: true },
        { id: 'rec-5', title: 'Agile Workflow Manager', author: 'Karim Hassan', authorEmail: 'karim.hassan@student.guc.edu.eg', authorAvatar: 'https://i.pravatar.cc/150?u=karimhassan', course: 'Project Management', description: 'A comprehensive SaaS platform for agile teams with Kanban boards, sprint reports, resource tracking, and GitHub/Slack integration.', programmingLanguages: 'TypeScript, Angular, Express', tags: ['TypeScript', 'Angular', 'SaaS', 'Agile'], createdAt: '2026-02-10T11:20:00Z', githubLink: 'https://github.com/karimh/agile-manager', avgRating: 4.6, ratingCount: 15, collaborators: [], instructorFeedback: [], visibility: 'public', isMock: true },
    ];

    const handleViewProject = (item) => {
        if (setSearchSelectedProject) {
            // First try localStorage
            const allUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
            const owner = allUsers.find(u => u.email === item.ownerEmail);
            const p = (owner?.projects || []).find(p => p.id === item.projectId);

            if (p && owner) {
                const ratings = p.ratings || [];
                const avgRating = ratings.length ? Math.round((ratings.reduce((s, r) => s + r.stars, 0) / ratings.length) * 10) / 10 : null;
                setSearchSelectedProject({
                    id: p.id,
                    title: p.title,
                    author: owner.firstName && owner.lastName ? `${owner.firstName} ${owner.lastName}` : owner.email,
                    authorEmail: owner.email,
                    authorAvatar: owner.profileData?.profilePic || null,
                    course: p.course,
                    tags: p.programmingLanguages ? p.programmingLanguages.split(',').map(l => l.trim()) : [],
                    description: p.description || '',
                    githubLink: p.githubLink || null,
                    demoVideoLink: p.demoVideoLink || null,
                    reportLink: p.reportLink || null,
                    avgRating,
                    ratingCount: ratings.length,
                    collaborators: p.collaborators || [],
                    tasks: p.tasks || [],
                    instructorFeedback: p.instructorFeedback || [],
                    ratings,
                    createdAt: p.createdAt,
                    visibility: p.visibility,
                });
            } else {
                // Fall back to hardcoded projects
                const hardcoded = HARDCODED_PROJECTS.find(hp => hp.id === item.projectId);
                setSearchSelectedProject(hardcoded || item);
            }
        }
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
                            onClick={() => { setActiveTab(tab.key); setHoveredIndex(null); }}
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
                            savedProjects.map((item, i) => {
                                const isHovered = hoveredIndex === i;
                                return (
                                    <div 
                                        key={i} 
                                        onClick={() => handleViewProject(item)}
                                        onMouseEnter={() => setHoveredIndex(i)}
                                        onMouseLeave={() => setHoveredIndex(null)}
                                        style={{ 
                                            padding: '18px 20px', 
                                            borderRadius: D.radiusLg, 
                                            border: `1px solid ${isHovered ? D.gold : D.border}`, 
                                            backgroundColor: isHovered ? (lightMode ? 'rgba(166,124,30,0.03)' : 'rgba(201,168,76,0.03)') : D.black2, 
                                            display: 'flex', 
                                            justifyContent: 'space-between', 
                                            alignItems: 'center', 
                                            gap: '15px',
                                            cursor: 'pointer',
                                            transition: 'all 0.18s ease',
                                            transform: isHovered ? 'translateY(-2px)' : 'none',
                                            boxShadow: isHovered ? '0 4px 12px rgba(0,0,0,0.1)' : 'none'
                                        }}
                                    >
                                        <div style={{ flex: 1 }}>
                                            <p style={{ margin: '0 0 4px 0', fontWeight: 700, color: isHovered ? D.gold : D.white, fontSize: '0.95em', transition: 'color 0.15s' }}>{item.title}</p>
                                            <p style={{ margin: '0 0 4px 0', color: D.muted, fontSize: '0.82em' }}>by {item.author}</p>
                                            {item.course && (
                                                <span style={{ fontSize: '0.72em', backgroundColor: 'rgba(201,168,76,0.1)', color: D.gold, padding: '2px 8px', borderRadius: '8px', fontWeight: 700 }}>
                                                    {item.course}
                                                </span>
                                            )}
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                                            <button 
                                                onClick={(e) => removeProject(e, item.projectId, item.ownerEmail)} 
                                                title="Remove from saved"
                                                style={{ padding: '8px', backgroundColor: 'transparent', color: D.red, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', transition: 'transform 0.15s' }}
                                                onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.1)'}
                                                onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                                            >
                                                <BookmarkFilled />
                                            </button>
                                        </div>
                                    </div>
                                );
                            })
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
                            savedPortfolios.map((item, i) => {
                                const isHovered = hoveredIndex === i;
                                return (
                                    <div 
                                        key={i} 
                                        onClick={() => handleViewPortfolio(item)}
                                        onMouseEnter={() => setHoveredIndex(i)}
                                        onMouseLeave={() => setHoveredIndex(null)}
                                        style={{ 
                                            padding: '18px 20px', 
                                            borderRadius: D.radiusLg, 
                                            border: `1px solid ${isHovered ? D.gold : D.border}`, 
                                            backgroundColor: isHovered ? (lightMode ? 'rgba(166,124,30,0.03)' : 'rgba(201,168,76,0.03)') : D.black2, 
                                            display: 'flex', 
                                            justifyContent: 'space-between', 
                                            alignItems: 'center', 
                                            gap: '15px',
                                            cursor: 'pointer',
                                            transition: 'all 0.18s ease',
                                            transform: isHovered ? 'translateY(-2px)' : 'none',
                                            boxShadow: isHovered ? '0 4px 12px rgba(0,0,0,0.1)' : 'none'
                                        }}
                                    >
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1 }}>
                                            <div style={{ width: '44px', height: '44px', borderRadius: '50%', backgroundColor: 'rgba(201,168,76,0.1)', border: `1px solid rgba(201,168,76,0.25)`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: D.gold, flexShrink: 0 }}>
                                                <span style={{ fontWeight: 700, fontSize: '1rem' }}>{(item.name || '?').charAt(0).toUpperCase()}</span>
                                            </div>
                                            <div>
                                                <p style={{ margin: '0 0 3px 0', fontWeight: 700, color: isHovered ? D.gold : D.white, fontSize: '0.95em', transition: 'color 0.15s' }}>{item.name}</p>
                                                <p style={{ margin: 0, color: D.muted, fontSize: '0.82em' }}>{item.ownerEmail}</p>
                                            </div>
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                                            <button 
                                                onClick={(e) => removePortfolio(e, item.ownerEmail)} 
                                                title="Remove from saved"
                                                style={{ padding: '8px', backgroundColor: 'transparent', color: D.red, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', transition: 'transform 0.15s' }}
                                                onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.1)'}
                                                onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                                            >
                                                <BookmarkFilled />
                                            </button>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

export default SavedItems;