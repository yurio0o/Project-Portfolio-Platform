import React from 'react';

function PublicInstructorProfile({ instructor, onBack }) {
  if (!instructor) return null;

  const data = instructor.profileData || {};
  const linked = data.linkedCourses || ['Bachelor Project'];
  const displayName = instructor.firstName && instructor.lastName 
    ? `Dr. ${instructor.firstName} ${instructor.lastName}` 
    : `Dr. ${instructor.email.split('@')[0]}`;
  
  const accentColor = '#6366F1';

  return (
    <div style={{ padding: '40px 20px', display: 'flex', justifyContent: 'center', fontFamily: "'Space Grotesk', sans-serif" }}>
      <div style={{ backgroundColor: '#ffffff', borderRadius: '24px', padding: '40px', width: '100%', maxWidth: '600px', boxShadow: '0 4px 24px rgba(0,0,0,0.06)', border: '1px solid #eaeaea', borderTop: `6px solid ${accentColor}`, boxSizing: 'border-box' }}>
        
        <button onClick={onBack} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#666', display: 'flex', alignItems: 'center', gap: '5px', fontFamily: "'Space Grotesk', sans-serif", fontSize: '0.95em', fontWeight: 'bold', marginBottom: '20px', padding: 0 }}>
          ← Back to Instructors
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '30px', borderBottom: '1px solid #eaeaea', paddingBottom: '20px' }}>
          {data.profilePic ? (
            <img src={data.profilePic} alt="Profile" style={{ width: '80px', height: '80px', borderRadius: '50%', objectFit: 'cover' }} />
          ) : (
            <div style={{ width: '80px', height: '80px', borderRadius: '50%', backgroundColor: 'rgba(99, 102, 241, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: accentColor }}>
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
            </div>
          )}
          <div>
            <h2 style={{ margin: '0 0 5px 0', color: '#111', fontSize: '1.8em' }}>{displayName}</h2>
            <p style={{ margin: '0', color: '#666', fontSize: '1em' }}>{instructor.email}</p>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          <div>
            <h4 style={{ margin: '0 0 10px 0', color: '#333', fontWeight: 'bold', fontSize: '1em', borderBottom: '1px dashed #eaeaea', paddingBottom: '5px' }}>Currently Teaching</h4>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {linked.map((course, i) => (
                <span key={i} style={{ backgroundColor: 'rgba(99, 102, 241, 0.08)', color: accentColor, padding: '6px 14px', borderRadius: '20px', fontSize: '0.85em', fontWeight: 'bold', border: `1px solid rgba(99, 102, 241, 0.2)` }}>
                  {course}
                </span>
              ))}
            </div>
          </div>

          <div>
            <h4 style={{ margin: '0 0 8px 0', color: '#333', fontWeight: 'bold', fontSize: '1em', borderBottom: '1px dashed #eaeaea', paddingBottom: '5px' }}>Educational Background</h4>
            <p style={{ margin: '0', color: data.education ? '#555' : '#999', lineHeight: '1.6' }}>{data.education || 'No information provided.'}</p>
          </div>
          
          <div>
            <h4 style={{ margin: '0 0 8px 0', color: '#333', fontWeight: 'bold', fontSize: '1em', borderBottom: '1px dashed #eaeaea', paddingBottom: '5px' }}>Biography</h4>
            <p style={{ margin: '0', color: data.biography ? '#555' : '#999', lineHeight: '1.6' }}>{data.biography || 'No biography provided.'}</p>
          </div>
          
          <div>
            <h4 style={{ margin: '0 0 8px 0', color: '#333', fontWeight: 'bold', fontSize: '1em', borderBottom: '1px dashed #eaeaea', paddingBottom: '5px' }}>Research Interests</h4>
            <p style={{ margin: '0', color: data.researchInterests ? '#555' : '#999', lineHeight: '1.6' }}>{data.researchInterests || 'No research interests provided.'}</p>
          </div>

        </div>
      </div>
    </div>
  );
}

export default PublicInstructorProfile;