import React from 'react';

function PublicInstructorProfile({ instructor, onBack }) {
  if (!instructor) return null;

  const data = instructor.profileData || {};
  const linked = data.linkedCourses || ['Bachelor Project'];
  const displayName = instructor.firstName && instructor.lastName
    ? `Dr. ${instructor.firstName} ${instructor.lastName}`
    : `Dr. ${instructor.email.split('@')[0]}`;

  // ── Design tokens ──
  const D = {
    black: '#0C0C0C', black2: '#141414', black3: '#1C1C1C',
    border: '#303030', gold: '#C9A84C',
    white: '#F9F6EE', muted: '#888070', muted2: '#5A554A',
    fontDisplay: "'Lora', Georgia, serif",
    fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
    radius: '22px', radiusLg: '28px',
  };

  const Section = ({ icon, title, value, placeholder }) => (
    <div style={{ background: D.black3, border: `1px solid ${D.border}`, borderRadius: D.radius, padding: '20px' }}>
      <h4 style={{ fontFamily: D.fontDisplay, fontSize: '0.95rem', fontWeight: 600, color: D.white, margin: '0 0 10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
        {icon}
        {title}
      </h4>
      <p style={{ margin: 0, color: value ? D.muted : D.muted2, lineHeight: 1.65, fontSize: '0.88rem', fontStyle: value ? 'normal' : 'italic' }}>
        {value || placeholder}
      </p>
    </div>
  );

  return (
    <div style={{ padding: '40px 20px', display: 'flex', justifyContent: 'center', fontFamily: D.fontBody }}>
      <div style={{ width: '100%', maxWidth: '680px' }}>

        {/* Back button */}
        <button
          onClick={onBack}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: D.muted, display: 'inline-flex', alignItems: 'center', gap: '6px', fontFamily: D.fontBody, fontSize: '0.85rem', fontWeight: 500, marginBottom: '24px', padding: 0, transition: 'color 0.2s' }}
          onMouseEnter={e => e.currentTarget.style.color = D.white}
          onMouseLeave={e => e.currentTarget.style.color = D.muted}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" /></svg>
          Back to Instructors
        </button>

        {/* Profile card */}
        <div style={{ background: D.black2, border: `1px solid ${D.border}`, borderTop: `3px solid ${D.gold}`, borderRadius: D.radiusLg, overflow: 'hidden', boxShadow: '0 8px 32px rgba(0,0,0,0.35)' }}>

          {/* Cover strip */}
          <div style={{ height: '100px', background: 'linear-gradient(135deg, #1C1C1C 0%, #1a1500 100%)', position: 'relative' }}>
            <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 60% 80% at 30% 50%, rgba(201,168,76,0.12) 0%, transparent 70%)' }} />
          </div>

          {/* Avatar + name */}
          <div style={{ padding: '0 32px 24px', position: 'relative' }}>
            <div style={{ position: 'absolute', top: '-44px' }}>
              {data.profilePic ? (
                <img src={data.profilePic} alt="Profile" style={{ width: '88px', height: '88px', borderRadius: '50%', objectFit: 'cover', border: `3px solid ${D.black2}` }} />
              ) : (
                <div style={{ width: '88px', height: '88px', borderRadius: '50%', backgroundColor: D.black3, border: `3px solid ${D.black2}`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: D.gold }}>
                  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>
                </div>
              )}
            </div>
            <div style={{ paddingTop: '52px' }}>
              <h2 style={{ fontFamily: D.fontDisplay, fontSize: '1.6rem', fontWeight: 700, color: D.white, margin: '0 0 4px' }}>{displayName}</h2>
              <p style={{ fontSize: '0.85rem', color: D.muted, margin: 0 }}>{instructor.email}</p>
            </div>
          </div>

          <div style={{ height: '1px', background: D.border, margin: '0 32px' }} />

          {/* Sections */}
          <div style={{ padding: '24px 32px', display: 'flex', flexDirection: 'column', gap: '14px' }}>

            {/* Currently Teaching */}
            <div style={{ background: D.black3, border: `1px solid ${D.border}`, borderRadius: D.radius, padding: '20px' }}>
              <h4 style={{ fontFamily: D.fontDisplay, fontSize: '0.95rem', fontWeight: 600, color: D.white, margin: '0 0 12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={D.gold} strokeWidth="2"><rect x="2" y="3" width="20" height="14" rx="2" /><line x1="8" y1="21" x2="16" y2="21" /><line x1="12" y1="17" x2="12" y2="21" /></svg>
                Currently Teaching
              </h4>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {linked.map((course, i) => (
                  <span key={i} style={{ display: 'inline-flex', alignItems: 'center', padding: '5px 12px', borderRadius: '20px', fontSize: '0.78rem', fontWeight: 600, background: 'rgba(201,168,76,0.12)', color: D.gold, border: '1px solid rgba(201,168,76,0.25)' }}>
                    {course}
                  </span>
                ))}
              </div>
            </div>

            <Section
              icon={<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={D.gold} strokeWidth="2"><path d="M22 10v6M2 10l10-5 10 5-10 5z" /><path d="M6 12v5c3 3 9 3 12 0v-5" /></svg>}
              title="Educational Background"
              value={data.education}
              placeholder="No information provided."
            />

            <Section
              icon={<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={D.gold} strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>}
              title="Biography"
              value={data.biography}
              placeholder="No biography provided."
            />

            <Section
              icon={<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={D.gold} strokeWidth="2"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>}
              title="Research Interests"
              value={data.researchInterests}
              placeholder="No research interests provided."
            />

          </div>
        </div>
      </div>
    </div>
  );
}

export default PublicInstructorProfile;
