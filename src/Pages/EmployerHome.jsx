
import React from 'react';

function EmployerHome({ user, setCurrentView, lightMode = false }) {
    const D = lightMode ? {
        black: '#F7F4ED', black2: '#FFFFFF', black3: '#EFF0E8',
        border: '#DEDAD0', gold: '#A67C1E',
        white: '#1A1714', muted: '#6E6659', muted2: '#ABA498',
        fontDisplay: "'Lora', Georgia, serif",
        fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
        radius: '22px', radiusLg: '28px',
    } : {
        black: '#0C0C0C', black2: '#141414', black3: '#1C1C1C',
        border: '#303030', gold: '#C9A84C',
        white: '#F9F6EE', muted: '#888070', muted2: '#5A554A',
        fontDisplay: "'Lora', Georgia, serif",
        fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
        radius: '22px', radiusLg: '28px',
    };

    const allUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
    const allInternships = JSON.parse(localStorage.getItem('guc_internships')) || [];
    const me = allUsers.find(u => u.email === user?.email);
    const companyName = me?.companyName || me?.profileData?.companyName || 'Your Company';
   const displayName = me?.firstName && me?.lastName ? `${me.firstName} ${me.lastName}` : user?.email?.split('@')[0];

    const myInternships = allInternships.filter(i => i.employerEmail === user?.email);
    const totalInternships = myInternships.length;

    const completedStudents = new Set();
    const activeStudents = new Set();
    allUsers.forEach(u => {
        (u.applications || []).forEach(app => {
            const internship = myInternships.find(i => i.id === app.internshipId);
            if (!internship) return;
            if (app.status === 'Accepted') {
                if (internship.isCompleted) completedStudents.add(u.email);
                else activeStudents.add(u.email);
            }
        });
    });

    const totalApplications = myInternships.reduce((sum, i) => {
        const apps = allUsers.flatMap(u => (u.applications || []).filter(a => a.internshipId === i.id));
        return sum + apps.length;
    }, 0);

    const acceptanceRate = totalApplications > 0
        ? Math.round((completedStudents.size + activeStudents.size) / totalApplications * 100)
        : 0;

    const statCards = [
        {
            icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>,
            label: 'INTERNSHIPS OFFERED',
            value: totalInternships,
        },
        {
            icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
            label: 'STUDENTS COMPLETED',
            value: completedStudents.size,
        },
        {
            icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
            label: 'ACTIVE INTERNS',
            value: activeStudents.size,
        },
        {
            icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>,
            label: 'TOTAL APPLICATIONS',
            value: totalApplications,
        },
    ];

     

    return (
        <div style={{ backgroundColor: D.black, minHeight: '100vh', fontFamily: D.fontBody, color: D.white }}>
            <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '60px 32px' }}>

               {/* Welcome Banner */}
                <div style={{ background: D.black2, padding: '60px 40px', borderRadius: '32px', textAlign: 'center', boxShadow: '0 8px 40px rgba(43, 43, 43, 0.4)', border: `1px solid ${D.border}`, borderTop: `3px solid ${D.gold}`, position: 'relative', overflow: 'hidden', marginBottom: '32px' }}>
                    <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 60% 50% at 50% 0%, rgba(201,168,76,0.08) 0%, transparent 70%)', pointerEvents: 'none' }} />
                    <div style={{ width: '44px', height: '2px', backgroundColor: D.gold, margin: '0 auto 20px', position: 'relative' }} />
                    <h2 style={{ fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '5px', color: D.muted, marginBottom: '20px', fontWeight: 500, fontFamily: D.fontBody, position: 'relative' }}>
                        Overview
                    </h2>
                    <h1 style={{ fontSize: 'clamp(2.5rem, 6vw, 4.5rem)', color: D.white, margin: '0', fontWeight: 800, lineHeight: 1.1, letterSpacing: '-2px', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '15px', fontFamily: D.fontDisplay, position: 'relative' }}>
                        <span style={{ color: '#4a4946' }}>Welcome,</span>
                        <span style={{ color: D.gold }}>{displayName}.</span>
                    </h1>
                    <p style={{ fontSize: '1.1rem', color: D.muted, marginTop: '24px', maxWidth: '550px', marginInline: 'auto', lineHeight: '1.7', fontWeight: 400, position: 'relative' }}>
                        It's a great day to find your next talent. Your dashboard is ready for you to explore.
                    </p>
                </div>

                {/* Stat Cards */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' }}>
                    {statCards.map((card, i) => (
                        <div key={i} style={{ backgroundColor: D.black2, border: `1px solid ${D.border}`, borderRadius: D.radius, padding: '24px 20px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px', color: D.gold }}>
                                {card.icon}
                                <span style={{ fontSize: '0.68rem', fontWeight: 700, color: D.muted, letterSpacing: '0.08em', textTransform: 'uppercase' }}>{card.label}</span>
                            </div>
                            <div style={{ fontSize: '2.2rem', fontWeight: 800, color: D.muted, lineHeight: 1 }}>{card.value}</div>
                        </div>
                    ))}
                </div>

                 
            </div>
        </div>
    );
}

export default EmployerHome;