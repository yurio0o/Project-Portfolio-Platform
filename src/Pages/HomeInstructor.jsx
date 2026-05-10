import React, { useMemo } from 'react';

function HomeInstructor({ user, lightMode = false }) {
  const isStudent = user?.role === 'Student';
  const isInstructor = user?.role === 'Course Instructor';

  const D = lightMode ? {
    black: '#F7F4ED', black2: '#FFFFFF', black3: '#EFF0E8',
    border: '#DEDAD0', gold: '#A67C1E',
    white: '#1A1714', muted: '#6E6659', muted2: '#ABA498',
    green: '#1A6B3C',
    fontDisplay: "'Lora', Georgia, serif",
    fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
    radius: '14px', radiusLg: '20px',
  } : {
    black: '#0C0C0C', black2: '#141414', black3: '#1C1C1C',
    border: '#303030', gold: '#C9A84C',
    white: '#F9F6EE', muted: '#888070', muted2: '#5A554A',
    green: '#4CAF76',
    fontDisplay: "'Lora', Georgia, serif",
    fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
    radius: '14px', radiusLg: '20px',
  };

  // --- DYNAMIC & HARDCODED DATA CALCULATION ---
  const stats = useMemo(() => {
    const allUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
    const allCourses = JSON.parse(localStorage.getItem('guc_courses')) || [];
    const me = allUsers.find(u => u.email === user?.email) || user;
    const displayName = me.firstName ? `${me.firstName} ${me.lastName}` : (user?.name || user?.email?.split('@')[0] || 'Guest');

    if (isStudent) {
      const myProjects = me?.projects || [];
      const totalProjects = myProjects.length;

      const langCounts = {};
      let totalLangs = 0;
      myProjects.forEach(p => {
        if (p.programmingLanguages) {
          const langs = p.programmingLanguages.split(',').map(l => l.trim()).filter(Boolean);
          langs.forEach(l => {
            langCounts[l] = (langCounts[l] || 0) + 1;
            totalLangs++;
          });
        }
      });

      const languageStats = Object.entries(langCounts)
        .map(([lang, count]) => ({ lang, count, pct: (count / totalLangs) * 100 }))
        .sort((a, b) => b.count - a.count);

      const collabCounts = {};
      myProjects.forEach(p => {
        if (p.collaborators) {
          p.collaborators.forEach(c => {
            if (c.email !== me.email && c.name) {
              collabCounts[c.name] = (collabCounts[c.name] || 0) + 1;
            }
          });
        }
      });

      const topCollabs = Object.entries(collabCounts)
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 4);

      const extraStats = {
        hoursCoded: 340,
        pullRequests: 48,
        successRate: '96%',
        activityTimeline: [
          { month: 'Nov', commits: 12 },
          { month: 'Dec', commits: 25 },
          { month: 'Jan', commits: 18 },
          { month: 'Feb', commits: 42 },
          { month: 'Mar', commits: 30 },
          { month: 'Apr', commits: 55 },
        ],
        domains: [
          { name: 'Full-Stack Web', value: 85 },
          { name: 'Database Systems', value: 75 },
          { name: 'UI/UX Design', value: 60 },
          { name: 'Algorithms & AI', value: 40 },
        ]
      };

      return { role: 'Student', displayName, totalProjects, languageStats, topCollabs, extraStats };

    } else {
      let supervisedProjectsCount = 0;
      const supervisedStudents = new Set();
      const langCounts = {};
      let totalLangs = 0;

      allUsers.filter(u => u.role === 'Student').forEach(student => {
        (student.projects || []).forEach(p => {
          const isSupervising = (p.collaborators || []).some(c => c.email === me.email || c.name === displayName);
          if (isSupervising || p.instructorEmail === me.email || p.instructor === displayName) {
            supervisedProjectsCount++;
            supervisedStudents.add(student.email);

            if (p.programmingLanguages) {
              const langs = p.programmingLanguages.split(',').map(l => l.trim()).filter(Boolean);
              langs.forEach(l => {
                langCounts[l] = (langCounts[l] || 0) + 1;
                totalLangs++;
              });
            }
          }
        });
      });

      const exactCourses = allCourses.filter(c => c.instructorEmail === me.email || c.instructor === displayName).length;
      const coursesCount = exactCourses > 0 ? exactCourses : 2; 

      const languageStats = Object.entries(langCounts)
        .map(([lang, count]) => ({ lang, count, pct: (count / totalLangs) * 100 }))
        .sort((a, b) => b.count - a.count).slice(0, 5);

      return { role: 'Instructor', displayName, supervisedProjectsCount, supervisedStudentsCount: supervisedStudents.size, coursesCount, languageStats };
    }
  }, [user, isStudent]);

  // Strictly bound metallic & platform palette tokens
  const langColors = [
    D.gold, 
    D.green, 
    D.muted, 
    D.muted2, 
    lightMode ? '#4A453E' : '#A49D90', 
    lightMode ? '#8C7343' : '#E0CA96'
  ];
  
  const maxCommits = isStudent ? Math.max(...stats.extraStats.activityTimeline.map(d => d.commits)) : 1;

  const StatCard = ({ icon, label, value, highlight }) => (
    <div style={{ backgroundColor: D.black3, border: `1px solid ${D.border}`, borderRadius: D.radius, padding: '18px', display: 'flex', flexDirection: 'column', gap: '8px', flex: 1, minWidth: '160px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <div style={{ width: '30px', height: '30px', borderRadius: '8px', backgroundColor: highlight ? (lightMode ? 'rgba(26,107,60,0.08)' : 'rgba(76,175,118,0.1)') : 'rgba(201,168,76,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: highlight ? D.green : D.gold }}>
          {icon}
        </div>
        <span style={{ color: D.muted, fontSize: '0.72em', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', fontFamily: D.fontBody }}>
          {label}
        </span>
      </div>
      <h3 style={{ margin: 0, color: highlight ? D.green : D.white, fontSize: '1.6rem', fontWeight: 700, fontFamily: D.fontBody, letterSpacing: '-0.02em' }}>
        {value}
      </h3>
    </div>
  );

  return (
    <div style={{ padding: '40px 20px', minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', fontFamily: D.fontBody, backgroundColor: D.black, boxSizing: 'border-box' }}>
      <div style={{ width: '100%', maxWidth: '960px', display: 'flex', flexDirection: 'column', gap: '30px' }}>
        
        {/* --- MAIN WELCOME HERO (ONLY SHOW FOR INSTRUCTOR) --- */}
        {!isStudent && (
          <div style={{
            background: D.black2, padding: '60px 40px', borderRadius: '32px', textAlign: 'center',
            boxShadow: '0 8px 40px rgba(0,0,0,0.4)', border: `1px solid ${D.border}`, borderTop: `3px solid ${D.gold}`,
            position: 'relative', overflow: 'hidden',
          }}>
            <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 60% 50% at 50% 0%, rgba(201,168,76,0.08) 0%, transparent 70%)', pointerEvents: 'none' }} />
            <div style={{ width: '44px', height: '2px', backgroundColor: D.gold, margin: '0 auto 20px', position: 'relative' }} />
            <h2 style={{ fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '5px', color: D.muted, marginBottom: '20px', fontWeight: 500, fontFamily: D.fontBody, position: 'relative' }}>
              Overview
            </h2>
            <h1 style={{ fontSize: 'clamp(2.5rem, 6vw, 4.5rem)', color: D.white, margin: '0', fontWeight: 800, lineHeight: 1.1, letterSpacing: '-2px', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '15px', fontFamily: D.fontDisplay, position: 'relative' }}>
              <span style={{ color: '#4a4946' }}>Welcome,</span>
              <span style={{ color: D.gold }}>{stats.displayName}.</span>
            </h1>
            <p style={{ fontSize: '1.1rem', color: D.muted, marginTop: '24px', maxWidth: '550px', marginInline: 'auto', lineHeight: '1.7', fontWeight: 400, position: 'relative' }}>
              It's a great day to build something meaningful. Your dashboard is ready for you to explore.
            </p>
          </div>
        )}

        {/* --- DASHBOARD CONTENT --- */}
        <div style={{ backgroundColor: D.black2, borderRadius: '24px', padding: '32px', border: `1px solid ${D.border}`, boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)' }}>
          
          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <h4 style={{ margin: 0, color: D.white, fontSize: '1.1em', fontWeight: 700 }}>
              {isStudent ? 'Your Portfolio Dashboard' : 'Supervision Overview'}
            </h4>
            {isStudent && <span style={{ fontSize: '0.8em', color: D.gold, fontWeight: 600, padding: '4px 10px', backgroundColor: 'rgba(201,168,76,0.08)', borderRadius: '8px' }}>Active Student</span>}
          </div>

          {/* Top Metric Cards Row */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', marginBottom: '30px' }}>
            {isStudent ? (
              <>
                <StatCard icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>} label="Total Projects" value={stats.totalProjects} />
                <StatCard icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>} label="Languages Used" value={stats.languageStats.length} />
                <StatCard icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>} label="Hours Coded" value={stats.extraStats.hoursCoded} />
                <StatCard highlight icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>} label="Milestone Rate" value={stats.extraStats.successRate} />
              </>
            ) : (
              <>
                <StatCard icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>} label="Projects Supervised" value={stats.supervisedProjectsCount} />
                <StatCard icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle></svg>} label="Mentored Students" value={stats.supervisedStudentsCount} />
                <StatCard icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>} label="Active Courses" value={stats.coursesCount} />
              </>
            )}
          </div>

          {/* MAIN VISUALIZATIONS GRID */}
          <div style={{ display: 'grid', gridTemplateColumns: isStudent ? '1fr 1fr' : '1fr', gap: '24px' }}>
            
            {/* 1. TOP TECH STACK (Shared by both) */}
            <div style={{ backgroundColor: D.black3, border: `1px solid ${D.border}`, borderRadius: D.radius, padding: '24px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <h4 style={{ margin: '0 0 16px 0', color: D.white, fontSize: '0.95em', fontWeight: 600 }}>
                  {isStudent ? 'Top Tech Stack Breakdown' : 'Supervised Tech Stack'}
                </h4>
                
                {stats.languageStats.length === 0 ? (
                  <p style={{ color: D.muted, fontSize: '0.85em', fontStyle: 'italic' }}>No languages mapped yet.</p>
                ) : (
                  <>
                    {/* Visual Stacked Bar Chart */}
                    <div style={{ display: 'flex', width: '100%', height: '10px', borderRadius: '5px', overflow: 'hidden', marginBottom: '22px' }}>
                      {stats.languageStats.map((lang, idx) => (
                        <div key={lang.lang} style={{ width: `${lang.pct}%`, backgroundColor: langColors[idx % langColors.length] }} title={`${lang.lang}: ${lang.pct.toFixed(1)}%`} />
                      ))}
                    </div>

                    {/* Legend Details */}
                    <div style={{ display: isInstructor ? 'grid' : 'flex', gridTemplateColumns: isInstructor ? '1fr 1fr' : 'none', flexDirection: isInstructor ? 'none' : 'column', gap: '12px' }}>
                      {stats.languageStats.map((lang, idx) => (
                        <div key={lang.lang} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <div style={{ width: '10px', height: '10px', borderRadius: '2px', backgroundColor: langColors[idx % langColors.length] }} />
                            <span style={{ color: D.white, fontSize: '0.88em', fontWeight: 500 }}>{lang.lang}</span>
                          </div>
                          <span style={{ color: D.muted, fontSize: '0.82em', fontWeight: 600 }}>{lang.pct.toFixed(1)}%</span>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* 2. ACTIVITY TIMELINE (VERTICAL BAR CHART) - Pulls strictly from gold/green tokens */}
            {isStudent && (
              <div style={{ backgroundColor: D.black3, border: `1px solid ${D.border}`, borderRadius: D.radius, padding: '24px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                  <h4 style={{ margin: 0, color: D.white, fontSize: '0.95em', fontWeight: 600 }}>Contribution Activity</h4>
                  <span style={{ fontSize: '0.75em', color: D.muted, fontWeight: 600 }}>Last 6 Months</span>
                </div>

                <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', height: '130px', paddingBottom: '12px', borderBottom: `1px solid ${D.border}`, paddingHorizontal: '10px' }}>
                  {stats.extraStats.activityTimeline.map((data, idx) => {
                    const heightPercent = (data.commits / maxCommits) * 100;
                    return (
                      <div key={idx} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '14%', gap: '8px', height: '100%', justifyContent: 'flex-end' }}>
                        <span style={{ fontSize: '0.7em', color: D.white, fontWeight: 700, opacity: 0.9 }}>{data.commits}</span>
                        <div style={{ 
                          width: '100%', maxWidth: '24px', height: `${heightPercent}%`, 
                          backgroundColor: idx === 5 ? D.green : D.gold, 
                          borderRadius: '4px 4px 0 0', transition: 'height 0.4s ease',
                          minHeight: '4px', opacity: idx === 5 ? 1 : 0.85
                        }} />
                        <span style={{ color: D.muted, fontSize: '0.75em', fontWeight: 600 }}>{data.month}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 3. DOMAIN EXPERTISE (HORIZONTAL PROGRESS BARS) - Completely locked to Gold/Green/Greys */}
            {isStudent && (
              <div style={{ backgroundColor: D.black3, border: `1px solid ${D.border}`, borderRadius: D.radius, padding: '24px' }}>
                <h4 style={{ margin: '0 0 20px 0', color: D.white, fontSize: '0.95em', fontWeight: 600 }}>Domain Focus</h4>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {stats.extraStats.domains.map((dom, i) => (
                    <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '0.85em', color: D.white, fontWeight: 500 }}>{dom.name}</span>
                        <span style={{ fontSize: '0.8em', color: D.muted, fontWeight: 700 }}>{dom.value}%</span>
                      </div>
                      
                      <div style={{ width: '100%', height: '6px', backgroundColor: 'rgba(136, 128, 112, 0.15)', borderRadius: '3px', overflow: 'hidden' }}>
                        <div style={{ 
                          width: `${dom.value}%`, height: '100%', 
                          // Pure palette assignment mapping directly to available metallic tokens
                          backgroundColor: i === 0 ? D.gold : i === 1 ? D.green : i === 2 ? D.muted : D.muted2,
                          borderRadius: '3px' 
                        }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 4. TOP COLLABORATORS (Student Only) */}
            {isStudent && (
              <div style={{ backgroundColor: D.black3, border: `1px solid ${D.border}`, borderRadius: D.radius, padding: '24px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <h4 style={{ margin: '0 0 16px 0', color: D.white, fontSize: '0.95em', fontWeight: 600 }}>Top Collaborators</h4>
                  {stats.topCollabs.length === 0 ? (
                    <p style={{ color: D.muted, fontSize: '0.85em', fontStyle: 'italic' }}>You haven't collaborated with anyone yet.</p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {stats.topCollabs.map((collab, idx) => (
                        <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', backgroundColor: D.black2, border: `1px solid ${D.border}`, borderRadius: '10px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <div style={{ width: '28px', height: '28px', borderRadius: '50%', backgroundColor: 'rgba(201,168,76,0.1)', color: D.gold, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.75em' }}>
                              {collab.name.charAt(0).toUpperCase()}
                            </div>
                            <span style={{ color: D.white, fontSize: '0.85em', fontWeight: 500 }}>{collab.name}</span>
                          </div>
                          <div style={{ textAlign: 'right' }}>
                            <span style={{ color: D.gold, fontSize: '0.85em', fontWeight: 700 }}>{collab.count}</span>
                            <span style={{ color: D.muted, fontSize: '0.75em', marginLeft: '4px' }}>Projects</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}

export default HomeInstructor;