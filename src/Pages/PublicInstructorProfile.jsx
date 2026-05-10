import React from 'react';

function PublicInstructorProfile({ instructor, lightMode = false }) {
  if (!instructor) return null;

  const data = instructor.profileData || {};
  const linked = data.linkedCourses || ['Bachelor Project'];
  const displayName = instructor.firstName && instructor.lastName
    ? `Dr. ${instructor.firstName} ${instructor.lastName}`
    : `Dr. ${instructor.email.split('@')[0]}`;

  // ── Design tokens ──
  const D = lightMode ? {
    black: '#F7F4ED', black2: '#FFFFFF', black3: '#EFF0E8',
    border: '#DEDAD0', gold: '#A67C1E',
    white: '#1A1714', muted: '#6E6659', muted2: '#ABA498',
    fontDisplay: "'Lora', Georgia, serif",
    fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
    radius: '16px', radiusLg: '24px',
  } : {
    black: '#0C0C0C', black2: '#141414', black3: '#1C1C1C',
    border: '#303030', gold: '#C9A84C',
    white: '#F9F6EE', muted: '#888070', muted2: '#5A554A',
    fontDisplay: "'Lora', Georgia, serif",
    fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
    radius: '16px', radiusLg: '24px',
  };

  const defaultAvatar = "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=200&auto=format&fit=crop";

  const rowStyle = { display: 'flex', alignItems: 'flex-start', gap: '20px', padding: '16px 0', borderBottom: `1px solid ${D.border}` };
  const rowLabelStyle = { display: 'flex', alignItems: 'center', gap: '10px', width: '180px', flexShrink: 0, color: D.muted, fontSize: '0.88rem', fontWeight: 600 };

  return (
    <div style={{ backgroundColor: D.black, minHeight: '100vh', fontFamily: D.fontBody }}>
      
      {/* ── BANNER ── */}
      <div style={{ position: 'relative', width: '100%', height: '80px', backgroundColor: D.black2, borderBottom: `1px solid ${D.border}` }} />

      {/* ── CONTENT ── */}
      <div style={{ maxWidth: '900px', margin: '0 auto', padding: '0 40px 80px' }}>
        
        {/* Header Row (Avatar + Name side-by-side) */}
        <div style={{ 
          display: 'flex', 
          alignItems: 'flex-end', 
          justifyContent: 'space-between', 
          marginTop: '-60px', 
          position: 'relative',
          gap: '24px'
        }}>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '24px' }}>
            {/* Avatar */}
            <div style={{ 
              width: '120px', 
              height: '120px', 
              borderRadius: '24px', 
              border: `4px solid ${D.black}`, 
              backgroundColor: D.black3, 
              overflow: 'hidden',
              flexShrink: 0,
              boxShadow: '0 8px 24px rgba(0,0,0,0.2)'
            }}>
              <img 
                src={data.profilePic || defaultAvatar} 
                alt="Profile" 
                style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
              />
            </div>

            {/* Name + Email */}
            <div style={{ paddingBottom: '10px' }}>
              <h1 style={{ 
                margin: 0, 
                fontFamily: D.fontDisplay, 
                fontWeight: 700, 
                fontSize: '2rem', 
                color: D.white,
                letterSpacing: '-0.02em'
              }}>
                {displayName}
              </h1>
              <p style={{ margin: '4px 0 0', color: D.muted, fontSize: '0.95rem' }}>
                {instructor.email}
              </p>
            </div>
          </div>
        </div> {/* <-- This was the missing closing tag */}

        <div style={{ height: '1px', backgroundColor: D.border, margin: '20px 0 28px' }} />

        {/* ── ACADEMIC BACKGROUND ── */}
        <section style={{ marginBottom: '32px' }}>
          <h3 style={{ margin: '0 0 2px', fontFamily: D.fontDisplay, fontWeight: 600, fontSize: '1.1rem', color: D.white }}>Academic Background</h3>
          <div style={{ ...rowStyle, borderBottom: 'none' }}>
            <div style={rowLabelStyle}>Education</div>
            <div style={{ flex: 1 }}>
              <span style={{ color: data.education ? D.white : D.muted2, fontSize: '0.92rem' }}>
                {data.education || 'Not specified'}
              </span>
            </div>
          </div>
        </section>

        <div style={{ height: '1px', backgroundColor: D.border, marginBottom: '28px' }} />

        {/* ── ABOUT SECTION ── */}
        <section style={{ marginBottom: '32px' }}>
          <h3 style={{ margin: '0 0 2px', fontFamily: D.fontDisplay, fontWeight: 600, fontSize: '1.1rem', color: D.white }}>About</h3>

          <div style={rowStyle}>
            <div style={rowLabelStyle}>Biography</div>
            <div style={{ flex: 1 }}>
              <p style={{ margin: 0, color: data.biography ? D.white : D.muted2, fontSize: '0.92rem', lineHeight: '1.6' }}>
                {data.biography || 'Not specified'}
              </p>
            </div>
          </div>

          <div style={{ ...rowStyle, borderBottom: 'none' }}>
            <div style={rowLabelStyle}>Research Interests</div>
            <div style={{ flex: 1 }}>
              <p style={{ margin: 0, color: data.researchInterests ? D.white : D.muted2, fontSize: '0.92rem', lineHeight: '1.6' }}>
                {data.researchInterests || 'Not specified'}
              </p>
            </div>
          </div>
        </section>

        <div style={{ height: '1px', backgroundColor: D.border, marginBottom: '20px' }} />

        {/* ── LINKED COURSES ── */}
        <section style={{ marginBottom: '32px' }}>
          <h3 style={{ margin: '0 0 10px', fontFamily: D.fontDisplay, fontWeight: 600, fontSize: '1.1rem', color: D.white }}>Linked Courses</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {linked.filter(c => c).map(course => (
              <span key={course} style={{ backgroundColor: 'rgba(201,168,76,0.1)', color: D.gold, padding: '6px 14px', borderRadius: '20px', fontSize: '0.85em', fontWeight: 700, border: `1px solid rgba(201,168,76,0.3)`, display: 'flex', alignItems: 'center', gap: '4px' }}>
                {course}
              </span>
            ))}
            {linked.length === 0 && (
               <span style={{ color: D.muted2, fontSize: '0.92rem', fontStyle: 'italic' }}>No courses currently linked.</span>
            )}
          </div>
        </section>

      </div>
    </div>
  );
}

export default PublicInstructorProfile;