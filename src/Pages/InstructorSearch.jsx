import React, { useState, useEffect } from 'react';

function InstructorSearch({ setCurrentView, setViewedInstructor }) {
  const [instructors, setInstructors] = useState([]);
  const [courses, setCourses] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [courseFilter, setCourseFilter] = useState('');

  const accentColor = '#6366F1';

  useEffect(() => {
    // Load users and filter only Instructors
    const existingUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
    const instructorList = existingUsers.filter(u => u.role === 'Course Instructor');
    setInstructors(instructorList);

    // Load available courses for the dropdown filter
    const existingCourses = JSON.parse(localStorage.getItem('guc_courses')) || [];
    setCourses(existingCourses);
  }, []);

  // Filter logic: Search by name/email AND filter by selected course
  const filteredInstructors = instructors.filter(inst => {
    const data = inst.profileData || {};
    const linked = data.linkedCourses || ['Bachelor Project'];
    const baseName = inst.firstName && inst.lastName 
        ? `${inst.firstName} ${inst.lastName}` 
        : inst.email;
    
    const matchesSearch = baseName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCourse = courseFilter === '' || linked.includes(courseFilter);

    return matchesSearch && matchesCourse;
  });

  const handleCardClick = (instructor) => {
    setViewedInstructor(instructor);
    setCurrentView('public-instructor-profile');
  };

  return (
    <div style={{ padding: '40px 20px', maxWidth: '1200px', margin: '0 auto', fontFamily: "'Space Grotesk', sans-serif" }}>
      
      {/* Header & Search Section */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', marginBottom: '50px', gap: '20px' }}>
        <div>
          <h1 style={{ margin: '0 0 10px 0', fontSize: '2.5em', color: '#111' }}>Find an Instructor</h1>
          <p style={{ margin: '0', color: '#666', fontSize: '1.1em' }}>Search for GUC faculty and view their courses and research interests.</p>
        </div>
        
        <div style={{ display: 'flex', gap: '15px', width: '100%', maxWidth: '600px' }}>
          <div style={{ position: 'relative', flex: 2 }}>
            <svg style={{ position: 'absolute', left: '15px', top: '50%', transform: 'translateY(-50%)', color: '#888' }} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
            <input 
              type="text" 
              placeholder="Search by instructor name..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ width: '100%', padding: '14px 14px 14px 45px', borderRadius: '12px', border: '1px solid #ddd', backgroundColor: '#f9fafb', color: '#333', fontFamily: "'Space Grotesk', sans-serif", fontSize: '1em', boxSizing: 'border-box', outline: 'none' }} 
            />
          </div>
          
          <select 
            value={courseFilter} 
            onChange={(e) => setCourseFilter(e.target.value)}
            style={{ flex: 1, padding: '14px', borderRadius: '12px', border: '1px solid #ddd', backgroundColor: '#f9fafb', color: '#333', fontFamily: "'Space Grotesk', sans-serif", fontSize: '1em', outline: 'none', cursor: 'pointer' }}
          >
            <option value="">All Courses</option>
            <option value="Bachelor Project">Bachelor Project</option>
            {courses.map(c => (
              <option key={c.id} value={`${c.code}: ${c.name}`}>{c.code}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Instructor Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '25px' }}>
        {filteredInstructors.length > 0 ? (
          filteredInstructors.map((inst, index) => {
            const data = inst.profileData || {};
            const linked = data.linkedCourses || ['Bachelor Project'];
            const displayName = inst.firstName && inst.lastName ? `Dr. ${inst.firstName} ${inst.lastName}` : `Dr. ${inst.email.split('@')[0]}`;
            
            return (
              <div 
                key={index} 
                className="project-card"
                onClick={() => handleCardClick(inst)}
                style={{ backgroundColor: '#ffffff', borderRadius: '16px', padding: '25px', border: '1px solid #eaeaea', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', cursor: 'pointer' }}
              >
                {data.profilePic ? (
                  <img src={data.profilePic} alt="Profile" style={{ width: '80px', height: '80px', borderRadius: '50%', objectFit: 'cover', marginBottom: '15px' }} />
                ) : (
                  <div style={{ width: '80px', height: '80px', borderRadius: '50%', backgroundColor: 'rgba(99, 102, 241, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: accentColor, marginBottom: '15px' }}>
                    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
                  </div>
                )}
                
                <h3 style={{ margin: '0 0 5px 0', color: '#222', fontSize: '1.3em' }}>{displayName}</h3>
                <p style={{ margin: '0 0 15px 0', color: '#666', fontSize: '0.9em' }}>{data.education || 'Faculty Member'}</p>
                
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'center', marginTop: 'auto' }}>
                  {linked.map((course, i) => (
                    <span key={i} style={{ backgroundColor: '#f3f4f6', color: '#444', padding: '4px 10px', borderRadius: '8px', fontSize: '0.8em', border: '1px solid #e5e7eb' }}>
                      {course.split(':')[0]} {/* Show only course code for brevity */}
                    </span>
                  ))}
                </div>
              </div>
            );
          })
        ) : (
          <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '60px', color: '#888' }}>
            <h3>No instructors found.</h3>
            <p>Try adjusting your search or course filter.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default InstructorSearch;