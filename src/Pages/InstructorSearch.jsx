import React, { useState, useEffect } from 'react';
import { toggleSavePortfolio, isPortfolioSaved } from '../utils/savedItems';

const getTheme = (light) => light ? {
  black: '#F7F4ED', black2: '#FFFFFF', black3: '#EFF0E8',
  border: '#DEDAD0', gold: '#A67C1E',
  white: '#1A1714', muted: '#6E6659', muted2: '#ABA498',
  fontDisplay: "'Lora', Georgia, serif",
  fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
  radius: '14px', radiusLg: '18px',
} : {
  black: '#0C0C0C', black2: '#141414', black3: '#1C1C1C',
  border: '#303030', gold: '#C9A84C',
  white: '#F9F6EE', muted: '#888070', muted2: '#5A554A',
  fontDisplay: "'Lora', Georgia, serif",
  fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
  radius: '14px', radiusLg: '18px',
};

function InstructorSearch({ setCurrentView, setViewedInstructor, lightMode = false, user }) {
  const [instructors, setInstructors] = useState([]);
  const [courses, setCourses] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [courseFilter, setCourseFilter] = useState('');

  const D = getTheme(lightMode);

  useEffect(() => {
    const existingUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
    
    // BEFORE:
    // const instructorList = existingUsers.filter(u => u.role === 'Course Instructor');

    // 🟢 AFTER: Filter out the instructor role AND explicitly drop the dummy email account
    const instructorList = existingUsers.filter(u => 
      u.role === 'Course Instructor' && 
      u.email.toLowerCase() !== 'dr.ahmed@guc.edu.eg' // ← Instantly removes him from the view
    );
    
    setInstructors(instructorList);

    const existingCourses = JSON.parse(localStorage.getItem('guc_courses')) || [];
    setCourses(existingCourses);
  }, []);

  const filteredInstructors = instructors.filter(inst => {
    const data = inst.profileData || {};
    const linked = data.linkedCourses || ['Bachelor Project'];
    const baseName = inst.firstName && inst.lastName
      ? `${inst.firstName} ${inst.lastName}`
      : inst.email;

    const matchesSearch = baseName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCourse = !courseFilter || linked.includes(courseFilter);

    return matchesSearch && matchesCourse;
  });

  const handleCardClick = (instructor) => {
    setViewedInstructor(instructor);
    setCurrentView('public-instructor-profile');
  };

  const labelStyle = { 
    display: 'block', 
    marginBottom: '8px', 
    fontWeight: 700, 
    color: D.muted, 
    fontSize: '0.72rem', 
    letterSpacing: '0.05em', 
    textTransform: 'uppercase' 
  };

  return (
    <div style={{ backgroundColor: D.black, minHeight: '100vh', fontFamily: D.fontBody, color: D.white }}>
      <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '60px 32px' }}>

        {/* Header */}
        <div style={{ marginBottom: '30px' }}>
          <h1 style={{ fontFamily: D.fontBody, fontSize: '1.8rem', fontWeight: 600, color: D.white, margin: '0 0 6px', lineHeight: 1.15 }}>
            Faculty Directory
          </h1>
          <p style={{ color: D.muted, margin: '0 0 28px', fontSize: '0.95rem' }}>
            Find instructors, view their academic profiles, and see linked courses.
          </p>
        </div>

        {/* Search & Filters */}
        <div style={{
          backgroundColor: D.black2,
          padding: '20px 24px',
          borderRadius: D.radiusLg,
          border: `1px solid ${D.border}`,
          marginBottom: '24px',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '16px',
          alignItems: 'flex-end'
        }}>
          <div style={{ flex: 2, minWidth: '240px' }}>
            <label style={labelStyle}>Search by Name</label>
            <div style={{ position: 'relative' }}>
              <svg style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: D.muted, pointerEvents: 'none' }} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                type="text"
                placeholder="Type instructor name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ width: '100%', padding: '10px 15px 10px 42px', borderRadius: D.radius, border: `1px solid ${D.border}`, backgroundColor: D.black3, color: D.white, fontFamily: D.fontBody, fontSize: '0.88rem', outline: 'none', boxSizing: 'border-box' }}
              />
            </div>
          </div>
          
          <div style={{ flex: 1, minWidth: '200px' }}>
            <label style={labelStyle}>Filter by Course</label>
            <select
              value={courseFilter}
              onChange={(e) => setCourseFilter(e.target.value)}
              style={{ width: '100%', padding: '10px 15px', borderRadius: D.radius, border: `1px solid ${D.border}`, backgroundColor: D.black3, color: D.white, fontFamily: D.fontBody, fontSize: '0.88rem', outline: 'none', cursor: 'pointer', appearance: 'none', boxSizing: 'border-box' }}
            >
              <option value="">All Courses</option>
              {courses.map(c => (
                <option key={c.id} value={`${c.code}: ${c.name}`}>{c.code}</option>
              ))}
            </select>
          </div>
        </div>

        <div style={{ marginBottom: '16px', color: D.muted, fontSize: '0.85rem' }}>
          {filteredInstructors.length} instructor{filteredInstructors.length !== 1 ? 's' : ''} found
        </div>

        {/* Instructor List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {filteredInstructors.length > 0 ? (
            filteredInstructors.map((inst) => (
              <InstructorCard
    key={inst.email}
    inst={inst}
    D={D}
    lightMode={lightMode}
    user={user}
    onClick={() => handleCardClick(inst)}
    showBookmark={false}        // ← Add this line
/>
            ))
          ) : (
            <div style={{ width: '100%', textAlign: 'center', padding: '80px 20px', color: D.muted, backgroundColor: D.black2, borderRadius: D.radiusLg, border: `1px solid ${D.border}` }}>
              <h3 style={{ fontFamily: D.fontBody, color: D.white, marginBottom: '8px' }}>No instructors found.</h3>
              <p style={{ margin: 0 }}>Try adjusting your search or course filter.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ==================== INSTRUCTOR CARD ====================
function InstructorCard({ inst, D, lightMode, user, onClick,showBookmark = true }) {
  const data = inst.profileData || {};
  const linked = data.linkedCourses || ['Bachelor Project'];
  const displayName = inst.firstName && inst.lastName
    ? `Dr. ${inst.firstName} ${inst.lastName}`
    : `Dr. ${inst.email.split('@')[0]}`;

  const [saved, setSaved] = useState(() =>
    user ? isPortfolioSaved(user.email, inst.email) : false
  );

  const handleBookmark = (e) => {
    e.stopPropagation();
    if (!user) return;
    const ownerName = inst.firstName && inst.lastName ? `${inst.firstName} ${inst.lastName}` : inst.email;
    const result = toggleSavePortfolio(user.email, inst.email, ownerName);
    setSaved(result);
  };

  return (
    <div
      onClick={onClick}
      style={{ 
        background: D.black2, 
        border: `1px solid ${D.border}`, 
        borderRadius: D.radiusLg, 
        padding: '16px 20px', 
        display: 'flex', 
        alignItems: 'center', 
        gap: '16px',
        cursor: 'pointer', 
        transition: 'all 0.2s ease',
        boxShadow: '0 1px 4px rgba(0,0,0,0.05)'
      }}
      onMouseEnter={e => { 
        e.currentTarget.style.borderColor = D.gold; 
        e.currentTarget.style.backgroundColor = lightMode ? 'rgba(166,124,30,0.03)' : 'rgba(201,168,76,0.03)';
        e.currentTarget.style.transform = 'translateY(-1px)'; 
      }}
      onMouseLeave={e => { 
        e.currentTarget.style.borderColor = D.border; 
        e.currentTarget.style.backgroundColor = D.black2;
        e.currentTarget.style.transform = 'none'; 
      }}
    >
      {/* Avatar */}
      <div style={{ flexShrink: 0, width: '56px', height: '56px', borderRadius: '50%', backgroundColor: 'rgba(201,168,76,0.1)', border: `1px solid rgba(201,168,76,0.25)`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: D.gold }}>
        {data.profilePic ? (
          <img src={data.profilePic} alt="Profile" style={{ width: '56px', height: '56px', borderRadius: '50%', objectFit: 'cover' }} />
        ) : (
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
            <circle cx="12" cy="7" r="4"></circle>
          </svg>
        )}
      </div>

      {/* Info */}
      <div style={{ flex: 1 }}>
        <h3 style={{ fontFamily: D.fontBody, fontSize: '1.1rem', fontWeight: 600, color: D.gold, margin: '0 0 2px', lineHeight: 1.3 }}>
          {displayName}
        </h3>
        <p style={{ margin: '0 0 8px', color: D.white, fontSize: '0.85rem', fontWeight: 500 }}>
          {data.education || 'Faculty Member'}
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          {linked.map((course, i) => (
            <span key={i} style={{ padding: '3px 10px', borderRadius: '12px', fontSize: '0.75rem', background: D.black3, color: D.muted, border: `1px solid ${D.border}` }}>
              {course.split(':')[0]}
            </span>
          ))}
        </div>
      </div>

      {/* Bookmark */}
      {user && (user.role === 'Student' || user.role === 'Employer') && showBookmark !== false &&  (
        <button
          onClick={handleBookmark}
          title={saved ? 'Remove from saved' : 'Save portfolio'}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: saved ? D.gold : D.muted, padding: '4px', flexShrink: 0 }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill={saved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
          </svg>
        </button>
      )}
    </div>
  );
}

export default InstructorSearch;