import React from 'react';

function HomeInstructor({ user }) {
  // Safe extraction: checking for name, then email, then a fallback
  const displayName = user?.name || user?.email?.split('@')[0] || 'Guest';

  return (
    <div style={{ 
      padding: '20px', 
      marginTop: '60px', // Pushes it down so it doesn't hide behind your Menu button
      minHeight: '80vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center', // Centers it vertically in the screen
      fontFamily: "'Space Grotesk', sans-serif"
    }}>
      {/* Main Welcome Hero */}
      <div style={{ 
        width: '100%',
        maxWidth: '900px',
        background: '#ffffff',
        padding: '80px 40px',
        borderRadius: '40px',
        textAlign: 'center',
        boxShadow: '0 10px 30px rgba(0, 0, 0, 0.03)',
        border: '1px solid #f0f0f0',
      }}>
        <h2 style={{ 
          fontSize: '0.85rem', 
          textTransform: 'uppercase', 
          letterSpacing: '5px', 
          color: '#A0A0A0',
          marginBottom: '20px',
          fontWeight: '500'
        }}>
          Overview
        </h2>

        <h1 style={{ 
          fontSize: '4.5rem', 
          color: '#111111', 
          margin: '0',
          fontWeight: '800',
          lineHeight: '1.1',
          letterSpacing: '-3px',
          display: 'flex', // Ensures "Welcome," and the Name sit together nicely
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: '15px'
        }}>
          <span>Welcome,</span> 
          <span style={{ color: '#0056b3' }}>{displayName}.</span>
        </h1>

        <p style={{ 
          fontSize: '1.25rem', 
          color: '#666', 
          marginTop: '24px',
          maxWidth: '550px',
          marginInline: 'auto',
          lineHeight: '1.6',
          fontWeight: '400'
        }}>
          It’s a great day to build something meaningful. Your dashboard is ready for you to explore.
        </p>
      </div>
    </div>
  );
}

export default HomeInstructor;