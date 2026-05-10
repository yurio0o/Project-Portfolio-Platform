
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
        {
    icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 3v18h18"></path><path d="M18 17V9"></path><path d="M13 17V5"></path><path d="M8 17v-3"></path></svg>,
    label: 'PROFILE VIEWS',
    value: '2.4K',
},

{
    icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>,
    label: 'AVG RESPONSE TIME',
    value: '4h',
},

{
    icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>,
    label: 'INTERVIEWS SENT',
    value: '37',
},

{
    icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 20h9"></path><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"></path></svg>,
    label: 'OPEN POSITIONS',
    value: '6',
},


    ];
    

     

    return (
        <div style={{ backgroundColor: D.black, minHeight: '100vh', fontFamily: D.fontBody, color: D.white }}>
            <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '60px 32px' }}>

               

                {/* Stat Cards */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' }}>
                    {statCards.map((card, i) => (
                        <div key={i} style={{ 
    backgroundColor: D.black2, 
    border: `1px solid ${D.border}`, 
    borderRadius: D.radius, 
    padding: '24px 20px',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    minHeight: '140px'
}}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px', color: D.gold }}>
                                {card.icon}
                                <span style={{ fontSize: '0.68rem', fontWeight: 700, color: D.muted, letterSpacing: '0.08em', textTransform: 'uppercase' }}>{card.label}</span>
                            </div>
                            <div style={{ fontSize: '2.2rem', fontWeight: 800, color: D.muted, lineHeight: 1 }}>{card.value}</div>
                        </div>
                    ))}
                </div>
{/* Internship Application Activity */}
<div style={{
    backgroundColor: D.black2,
    border: `1px solid ${D.border}`,
    borderRadius: D.radiusLg,
    padding: '28px',
}}>
    
    <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '24px'
    }}>
        <h3 style={{
            margin: 0,
            color: D.white,
            fontSize: '1rem',
            fontWeight: 700
        }}>
            Internship Application Activity
        </h3>

        <span style={{
            color: D.muted,
            fontSize: '0.8rem',
            fontWeight: 600
        }}>
            Last 6 Months
        </span>
    </div>

    <div style={{
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'space-between',
        height: '220px',
        borderBottom: `1px solid ${D.border}`,
        paddingBottom: '14px'
    }}>
        {[
            { month: 'Nov', applications: 24 },
            { month: 'Dec', applications: 38 },
            { month: 'Jan', applications: 31 },
            { month: 'Feb', applications: 52 },
            { month: 'Mar', applications: 67 },
            { month: 'Apr', applications: 81 },
        ].map((item, idx) => (
            <div
                key={idx}
                style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    width: '14%',
                    height: '100%',
                    justifyContent: 'flex-end',
                    gap: '10px'
                }}
            >
                <span style={{
                    fontSize: '0.78rem',
                    color: D.white,
                    fontWeight: 700
                }}>
                    {item.applications}
                </span>

                <div style={{
                    width: '28px',
                    height: `${item.applications * 2.2}px`,
                    backgroundColor: idx === 5 ? D.gold : D.muted,
                    borderRadius: '8px 8px 0 0',
                    transition: '0.3s',
                    opacity: idx === 5 ? 1 : 0.8
                }} />

                <span style={{
                    color: D.muted,
                    fontSize: '0.75rem',
                    fontWeight: 600
                }}>
                    {item.month}
                </span>
            </div>
        ))}
    </div>
</div>
                 
            </div>
        </div>
        
    );
    
}

export default EmployerHome;