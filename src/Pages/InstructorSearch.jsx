import React, { useState, useEffect } from 'react';

const getTheme = (light) => light ? {
  black: '#F7F4ED', black2: '#FFFFFF', black3: '#EFF0E8',
  border: '#DEDAD0', gold: '#A67C1E',
  white: '#1A1714', muted: '#6E6659', muted2: '#ABA498',
  fontDisplay: "'Lora', Georgia, serif",
  fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
  radius: '22px', radiusLg: '28px',
} : {
  black: '#0C0C0C', black2: '#141414', black3: '#1C1C1C',
  border: '#303030', gold: '#C9A84C',
  white: '#F9F6EE', muted: '#888070', muted2: '#5A554A',
  fontDisplay: "'Lora', Georgia, serif",
  fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
  radius: '22px', radiusLg: '28px',
};

function InstructorSearch({ setCurrentView, setViewedInstructor, lightMode = false }) {
  const [instructors, setInstructors] = useState([]);
  const [courses, setCourses] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [courseFilter, setCourseFilter] = useState('');

  const D = getTheme(lightMode);

  useEffect(() => {
    const existingUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
    const instructorList = existingUsers.filter(u => u.role === 'Course Instructor');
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
    const matchesCourse = courseFilter === '' || linked.includes(courseFilter);

    return matchesSearch && matchesCourse;
  });

  const handleCardClick = (instructor) => {
    setViewedInstructor(instructor);
    setCurrentView('public-instructor-profile');
  };

  return (
    <div style={{ backgroundColor: D.black, minHeight: '100vh', fontFamily: D.fontBody, color: D.white }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 32px' }}>

        {/* ── Header & Search ── */}
        <div style={{ textAlign: 'center', marginBottom: '36px' }}>
          <div style={{ width: '44px', height: '2px', backgroundColor: D.gold, margin: '0 auto 14px' }} />
          <h2 style={{ fontFamily: D.fontDisplay, fontSize: 'clamp(1.4rem, 2.5vw, 2rem)', fontWeight: 600, color: D.white, margin: '0 0 6px', lineHeight: 1.15 }}>Faculty Instructors</h2>
          <p style={{ color: D.muted, margin: '0 0 28px', fontSize: '0.88rem' }}>Search for GUC faculty and view their courses and research interests.</p>

          {/* Search + filter row */}
          <div style={{ display: 'flex', gap: '12px', maxWidth: '560px', margin: '0 auto' }}>
            <div style={{ position: 'relative', flex: 2 }}>
              <svg style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: D.muted, pointerEvents: 'none' }} width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
              <input
                type="text"
                placeholder="Search by instructor name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ width: '100%', padding: '11px 15px 11px 42px', borderRadius: D.radius, border: `1px solid ${D.border}`, backgroundColor: D.black3, color: D.white, fontFamily: D.fontBody, fontSize: '0.88rem', outline: 'none', boxSizing: 'border-box' }}
              />
            </div>
            <select
              value={courseFilter}
              onChange={(e) => setCourseFilter(e.target.value)}
              style={{ flex: 1, padding: '11px 15px', borderRadius: D.radius, border: `1px solid ${D.border}`, backgroundColor: D.black3, color: D.white, fontFamily: D.fontBody, fontSize: '0.88rem', outline: 'none', cursor: 'pointer', appearance: 'none' }}
            >
              <option value="">All Courses</option>
              <option value="Bachelor Project">Bachelor Project</option>
              {courses.map(c => (
                <option key={c.id} value={`${c.code}: ${c.name}`}>{c.code}</option>
              ))}
            </select>
          </div>
        </div>

        {/* ── Instructor Grid — centered flex ── */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '18px', justifyContent: 'center' }}>
          {filteredInstructors.length > 0 ? (
            filteredInstructors.map((inst, index) => {
              const data = inst.profileData || {};
              const linked = data.linkedCourses || ['Bachelor Project'];
              const displayName = inst.firstName && inst.lastName
                ? `Dr. ${inst.firstName} ${inst.lastName}`
                : `Dr. ${inst.email.split('@')[0]}`;

              return (
                <div
                  key={index}
                  onClick={() => handleCardClick(inst)}
                  style={{ flex: '0 1 300px', minWidth: '240px', background: D.black2, border: `1px solid ${D.border}`, borderRadius: D.radiusLg, padding: '24px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', boxShadow: lightMode ? '0 2px 12px rgba(0,0,0,0.08)' : '0 2px 12px rgba(0,0,0,0.18)', cursor: 'pointer', transition: 'all 0.3s ease' }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = lightMode ? D.gold : 'rgba(201,168,76,0.35)'; e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = lightMode ? '0 12px 36px rgba(0,0,0,0.12)' : '0 12px 36px rgba(0,0,0,0.3)'; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = D.border; e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = lightMode ? '0 2px 12px rgba(0,0,0,0.08)' : '0 2px 12px rgba(0,0,0,0.18)'; }}
                >
                  {/* Avatar */}
                  {data.profilePic ? (
                    <img src={data.profilePic} alt="Profile" style={{ width: '80px', height: '80px', borderRadius: '50%', objectFit: 'cover', marginBottom: '16px', border: `2px solid ${D.border}` }} />
                  ) : (
                    <div style={{ width: '80px', height: '80px', borderRadius: '50%', backgroundColor: D.black3, border: `2px solid ${D.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: D.gold, marginBottom: '16px' }}>
                      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>
                    </div>
                  )}

                  <h3 style={{ fontFamily: D.fontDisplay, fontSize: '1.1rem', fontWeight: 600, color: D.white, margin: '0 0 5px', lineHeight: 1.3 }}>{displayName}</h3>
                  <p style={{ margin: '0 0 16px', color: D.muted, fontSize: '0.82rem' }}>{data.education || 'Faculty Member'}</p>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', justifyContent: 'center', marginTop: 'auto' }}>
                    {linked.map((course, i) => (
                      <span key={i} style={{ padding: '3px 10px', borderRadius: '8px', fontSize: '0.72rem', background: D.black3, color: D.muted, border: `1px solid ${D.border}` }}>
                        {course.split(':')[0]}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })
          ) : (
            <div style={{ width: '100%', textAlign: 'center', padding: '60px', color: D.muted }}>
              <h3 style={{ fontFamily: D.fontDisplay, color: D.white, marginBottom: '8px' }}>No instructors found.</h3>
              <p style={{ margin: 0 }}>Try adjusting your search or course filter.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default InstructorSearch;
