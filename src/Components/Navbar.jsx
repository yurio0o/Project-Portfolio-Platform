import React from 'react';

function Navbar({ user, setCurrentView }) {
  return (
    <nav style={{ 
      display: 'flex', 
      justifyContent: 'space-between', 
      alignItems: 'center', 
      padding: '20px 40px', 
      backgroundColor: '#ffffff', 
      borderBottom: '1px solid #eaeaea', 
      fontFamily: "'Space Grotesk', sans-serif"
    }}>
      
      {/* Brand / Logo - Now perfectly wired to go Home */}
      <div 
        style={{ fontSize: '1.5em', fontWeight: 'bold', color: '#222', cursor: 'pointer' }}
        onClick={() => setCurrentView('home')} 
      >
        GUC <span style={{ fontWeight: 'normal', color: '#888' }}>Portfolio</span>
      </div>

      {/* Navigation Links */}
      <div style={{ display: 'flex', gap: '30px', alignItems: 'center' }}>
        
        <span 
          onClick={() => setCurrentView('home')} 
          style={{ color: '#555', cursor: 'pointer', transition: 'color 0.2s', fontWeight: '500' }}
          onMouseOver={(e) => e.target.style.color = '#000'}
          onMouseOut={(e) => e.target.style.color = '#555'}
        >
          Home
        </span>

        <span 
          onClick={() => setCurrentView('projects')} 
          style={{ color: '#555', cursor: 'pointer', transition: 'color 0.2s', fontWeight: '500' }}
          onMouseOver={(e) => e.target.style.color = '#000'}
          onMouseOut={(e) => e.target.style.color = '#555'}
        >
          Projects
        </span>

        {/* NEW INSTRUCTORS LINK ADDED HERE */}
        <span 
          onClick={() => setCurrentView('instructors')} 
          style={{ color: '#555', cursor: 'pointer', transition: 'color 0.2s', fontWeight: '500' }}
          onMouseOver={(e) => e.target.style.color = '#000'}
          onMouseOut={(e) => e.target.style.color = '#555'}
        >
          Instructors
        </span>

        {/* Dynamic Link - Show profile if logged in, otherwise show login option */}
        {user ? (
          <span 
            onClick={() => setCurrentView('profile')} 
            style={{ color: '#555', cursor: 'pointer', transition: 'color 0.2s', fontWeight: '500' }}
            onMouseOver={(e) => e.target.style.color = '#000'}
            onMouseOut={(e) => e.target.style.color = '#555'}
          >
            My Profile
          </span>
        ) : (
          <span 
            onClick={() => setCurrentView('login')} 
            style={{ color: '#6366F1', cursor: 'pointer', transition: 'color 0.2s', fontWeight: 'bold' }}
            onMouseOver={(e) => e.target.style.color = '#4f46e5'}
            onMouseOut={(e) => e.target.style.color = '#6366F1'}
          >
            Login
          </span>
        )}
      </div>
    </nav>
  );
}

export default Navbar;