import React from 'react';

function Home({ setCurrentView }) {
  // Dummy data for the "Top Rated" projects
  const featuredProjects = [
    { id: 1, title: 'AI Traffic Optimizer', author: 'Youssef Ahmed', faculty: 'MET'},
    { id: 2, title: 'Smart Health Monitor', author: 'Maya Elnaggar', faculty: 'IET'},
    { id: 3, title: 'Eco-Friendly Smart City', author: 'Omar Tareq', faculty: 'Engineering'}
  ];

  const accentColor = '#6366F1'; // The platform's indigo accent

  return (
    <div style={{ padding: '0px 20px 60px 20px', fontFamily: "'Space Grotesk', sans-serif" }}>
      
      {/* 1. HERO SECTION */}
      <div style={{ 
        textAlign: 'center', 
        padding: '80px 20px', 
        backgroundColor: '#ffffff',
        borderRadius: '0 0 40px 40px', // Curves the bottom of the hero section
        marginBottom: '60px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.02)'
      }}>
        <h1 style={{ fontSize: '3.5em', color: '#111', margin: '0 0 20px 0', fontWeight: 'bold' }}>
          Discover GUC's Top Talent.
        </h1>
        <p style={{ fontSize: '1.2em', color: '#666', maxWidth: '600px', margin: '0 auto 40px auto', lineHeight: '1.6' }}>
          A curated gallery of Bachelor Projects, lab assignments, and outstanding student work from the German University in Cairo.
        </p>
        
        <div style={{ display: 'flex', gap: '15px', justifyContent: 'center' }}>
          <button 
            onClick={() => setCurrentView('projects')}
            style={{ padding: '16px 32px', backgroundColor: accentColor, color: 'white', border: 'none', borderRadius: '12px', fontSize: '1.1em', fontWeight: 'bold', cursor: 'pointer', transition: '0.2s' }}
          >
            Explore All Projects
          </button>
          <button 
            onClick={() => setCurrentView('register')}
            style={{ padding: '16px 32px', backgroundColor: '#f9fafb', color: '#333', border: '1px solid #ddd', borderRadius: '12px', fontSize: '1.1em', fontWeight: 'bold', cursor: 'pointer', transition: '0.2s' }}
          >
            Join the Platform
          </button>
        </div>
      </div>

      {/* 2. FEATURED PROJECTS SECTION */}
      <div style={{ maxWidth: '1000px', margin: '0 auto', textAlign: 'left' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '30px' }}>
          <div>
            <h2 style={{ fontSize: '2em', color: '#111', margin: '0 0 8px 0', fontWeight: 'bold' }}>Featured Projects</h2>
            <p style={{ margin: '0', color: '#666' }}>Top rated Bachelor Projects from this semester.</p>
          </div>
          <span 
            onClick={() => setCurrentView('projects')}
            style={{ color: accentColor, fontWeight: 'bold', cursor: 'pointer' }}
          >
            View all →
          </span>
        </div>

        {/* The Grid of 3 Cards */}
        <div style={{ display: 'flex', gap: '25px', flexWrap: 'wrap', justifyContent: 'center' }}>
          {featuredProjects.map(project => (
            <div 
              key={project.id} 
              className="project-card" 
              onClick={() => setCurrentView('projects')}
              style={{
                flex: '1',
                minWidth: '280px',
                backgroundColor: '#ffffff',
                borderRadius: '20px',
                padding: '30px',
                border: '1px solid #eaeaea',
                display: 'flex',
                flexDirection: 'column',
                boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                transition: 'all 0.3s ease',
                cursor: 'pointer'
              }}
            >
              <div style={{ fontSize: '3em', marginBottom: '15px' }}>{project.emoji}</div>
              <h3 style={{ margin: '0 0 10px 0', color: '#111', fontSize: '1.4em' }}>{project.title}</h3>
              <p style={{ margin: '0 0 5px 0', color: '#555', fontWeight: 'bold' }}>{project.author}</p>
              <p style={{ margin: '0', color: '#888', fontSize: '0.9em' }}>{project.faculty}</p>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}

export default Home;