import React, { useState } from 'react';
import { MOCK_PROJECTS } from '../DummyData/dummy.jsx'; // Importing the centralized data

function Projects() {
  const [searchTerm, setSearchTerm] = useState('');

  // Filtering logic
  const filteredProjects = MOCK_PROJECTS.filter(project => 
    project.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    project.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase())) ||
    project.course.toLowerCase().includes(searchTerm.toLowerCase()) ||
    project.author.toLowerCase().includes(searchTerm.toLowerCase()) // Added author search
  );

  const accentColor = '#6366F1'; 

  return (
    <div style={{ padding: '40px 20px', maxWidth: '1200px', margin: '0 auto', fontFamily: "'Space Grotesk', sans-serif" }}>
      
      {/* Header & Search Section */}
      <div style={{ 
        display: 'flex', 
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        marginBottom: '50px', 
        gap: '20px' 
      }}>
        <div>
          <h1 style={{ margin: '0 0 10px 0', fontSize: '2.5em', color: '#111' }}>GUC Project Showcase</h1>
          <p style={{ margin: '0', color: '#666', fontSize: '1.1em' }}>Discover the latest lab work and bachelor projects from our students.</p>
        </div>
        
        <div style={{ position: 'relative', width: '100%', maxWidth: '500px' }}>
          <svg style={{ position: 'absolute', left: '15px', top: '50%', transform: 'translateY(-50%)', color: '#888' }} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
          <input 
            type="text" 
            placeholder="Search by title, course, or tech stack..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ 
              width: '100%', 
              padding: '14px 14px 14px 45px', 
              borderRadius: '12px', 
              border: '1px solid #ddd', 
              backgroundColor: '#f9fafb', 
              color: '#333',
              fontFamily: "'Space Grotesk', sans-serif",
              fontSize: '1em',
              boxSizing: 'border-box',
              outline: 'none',
              boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.02)'
            }} 
          />
        </div>
      </div>

      {/* Projects Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '25px' }}>
        {filteredProjects.length > 0 ? (
          filteredProjects.map(project => (
            <div 
              key={project.id} 
              className="project-card"
              style={{ 
                backgroundColor: '#ffffff', 
                borderRadius: '16px', 
                padding: '25px', 
                border: '1px solid #eaeaea', 
                display: 'flex',
                flexDirection: 'column',
                boxShadow: '0 4px 12px rgba(0,0,0,0.05)', 
                cursor: 'pointer'
              }}
            >
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '15px' }}>
                <span style={{ backgroundColor: 'rgba(99, 102, 241, 0.1)', color: accentColor, padding: '4px 10px', borderRadius: '6px', fontSize: '0.8em', fontWeight: 'bold' }}>
                  {project.course}
                </span>
                <span style={{ color: '#888', fontSize: '0.9em' }}>{project.author}</span> {/* Changed to project.author based on dummyData */}
              </div>
              
              <h3 style={{ margin: '0 0 10px 0', color: '#222', fontSize: '1.4em' }}>{project.title}</h3>
              <p style={{ margin: '0 0 20px 0', color: '#555', fontSize: '0.95em', lineHeight: '1.5', flex: 1 }}>{project.description}</p>
              
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: 'auto' }}>
                {project.tags.map((tag, index) => (
                  <span key={index} style={{ backgroundColor: '#f3f4f6', color: '#444', padding: '4px 10px', borderRadius: '4px', fontSize: '0.8em', border: '1px solid #e5e7eb' }}>
                    {tag}
                  </span>
                ))}
              </div>

            </div>
          ))
        ) : (
          <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '60px', color: '#888' }}>
            <h3>No projects found matching "{searchTerm}"</h3>
            <p>Try adjusting your search criteria.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Projects;