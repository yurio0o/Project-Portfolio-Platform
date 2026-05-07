import React from 'react';

function HomeInstructor({ user }) {
  const displayName = user?.name || user?.email?.split('@')[0] || 'Guest';

  const D = {
    black: '#0C0C0C', black2: '#141414', black3: '#1C1C1C',
    border: '#303030', gold: '#C9A84C',
    white: '#F9F6EE', muted: '#888070',
    fontDisplay: "'Lora', Georgia, serif",
    fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
    radiusLg: '28px',
  };

  return (
    <div style={{
      padding: '20px',
      marginTop: '60px',
      minHeight: '80vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: D.fontBody,
    }}>
      {/* Main Welcome Hero */}
      <div style={{
        width: '100%',
        maxWidth: '900px',
        background: D.black2,
        padding: '80px 40px',
        borderRadius: '40px',
        textAlign: 'center',
        boxShadow: '0 8px 40px rgba(0,0,0,0.4)',
        border: `1px solid ${D.border}`,
        borderTop: `3px solid ${D.gold}`,
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* Subtle radial gold glow */}
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 60% 50% at 50% 0%, rgba(201,168,76,0.08) 0%, transparent 70%)', pointerEvents: 'none' }} />

        <div style={{ width: '44px', height: '2px', backgroundColor: D.gold, margin: '0 auto 20px', position: 'relative' }} />

        <h2 style={{
          fontSize: '0.8rem',
          textTransform: 'uppercase',
          letterSpacing: '5px',
          color: D.muted,
          marginBottom: '20px',
          fontWeight: 500,
          fontFamily: D.fontBody,
          position: 'relative',
        }}>
          Overview
        </h2>

        <h1 style={{
          fontSize: 'clamp(2.5rem, 6vw, 4.5rem)',
          color: D.white,
          margin: '0',
          fontWeight: 800,
          lineHeight: 1.1,
          letterSpacing: '-2px',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: '15px',
          fontFamily: D.fontDisplay,
          position: 'relative',
        }}>
          <span>Welcome,</span>
          <span style={{ color: D.gold }}>{displayName}.</span>
        </h1>

        <p style={{
          fontSize: '1.1rem',
          color: D.muted,
          marginTop: '24px',
          maxWidth: '550px',
          marginInline: 'auto',
          lineHeight: '1.7',
          fontWeight: 400,
          position: 'relative',
        }}>
          It's a great day to build something meaningful. Your dashboard is ready for you to explore.
        </p>
      </div>
    </div>
  );
}

export default HomeInstructor;
