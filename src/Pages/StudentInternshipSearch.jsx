import React, { useState, useEffect } from 'react';
function StudentInternshipSearch({ user, setCurrentView, lightMode = false }) {
  const [internships, setInternships] = useState([]);
  const [filteredInternships, setFilteredInternships] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [companyFilter, setCompanyFilter] = useState('');
  const [durationFilter, setDurationFilter] = useState('');
  const [sortOption, setSortOption] = useState('newest');
  const [selectedInternship, setSelectedInternship] = useState(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [loading, setLoading] = useState(true);
  

 // ── Design tokens ──
  const D = lightMode ? {
    black: '#F7F4ED', black2: '#FFFFFF', black3: '#EFF0E8',
    border: '#DEDAD0', gold: '#A67C1E',
    white: '#1A1714', muted: '#6E6659', muted2: '#ABA498',
    green: '#1A6B3C', red: '#B91C1C',
    fontDisplay: "'Lora', Georgia, serif",
    fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
    radius: '16px', radiusLg: '24px',
  } : {
    black: '#0C0C0C', black2: '#141414', black3: '#1C1C1C',
    border: '#303030', gold: '#C9A84C',
    white: '#F9F6EE', muted: '#888070', muted2: '#5A554A',
    green: '#4CAF76', red: '#D94F4F',
    fontDisplay: "'Lora', Georgia, serif",
    fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
    radius: '16px', radiusLg: '24px',
  };
  const uniqueCompanies = [...new Set(internships.map(i => i.companyName).filter(Boolean))].sort();
  
  // Hardcoded fallback image for companies without a logo
  const defaultCompanyPic = "https://images.unsplash.com/photo-1560179707-f14e90ef3623?q=80&w=200&auto=format&fit=crop";

  useEffect(() => {
    loadInternships();
  }, []);

  const loadInternships = () => {
    const allInternships = JSON.parse(localStorage.getItem('guc_internships')) || [];
    const allUsers = JSON.parse(localStorage.getItem('guc_users')) || [];

    const activeInternships = allInternships
      .filter(item => !item.isArchived && item.status !== 'filled')
      .map(internship => {
        const employer = allUsers.find(u => u.email === internship.employerEmail);
        let companyName = "Unknown Company";
        let companyLogo = null;
        
        if (employer) {
          companyName =
            employer.employerData?.companyName ||
            employer.companyName ||
            employer.name ||
            employer.username ||
            "Unknown Company";
            
          companyLogo = 
            employer.employerData?.logo || 
            employer.profileData?.profilePic || 
            employer.profilePic || 
            null;
        }
        return { ...internship, companyName, companyLogo };
      });

    setInternships(activeInternships);
    setFilteredInternships(activeInternships);
    setLoading(false);
  };

  useEffect(() => {
    let result = [...internships];

    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      result = result.filter(i =>
        i.title?.toLowerCase().includes(term) ||
        i.companyName?.toLowerCase().includes(term) ||
        i.skills?.toLowerCase().includes(term) ||
        i.languages?.toLowerCase().includes(term)
      );
    }

    if (companyFilter.trim()) {
      const term = companyFilter.toLowerCase();
      result = result.filter(i => i.companyName.toLowerCase().includes(term));
    }

    if (durationFilter) {
      result = result.filter(i => i.duration === durationFilter);
    }

    if (sortOption === 'newest') {
      result.sort((a, b) => new Date(b.postedDate) - new Date(a.postedDate));
    } else if (sortOption === 'oldest') {
      result.sort((a, b) => new Date(a.postedDate) - new Date(b.postedDate));
    }

    setFilteredInternships(result);
  }, [searchTerm, companyFilter, durationFilter, sortOption, internships]);

  const handleApply = () => {
    if (!coverLetter.trim()) {
      alert("Please write a short cover letter before applying.");
      return;
    }

    alert(`✅ Application Submitted!\n\nPosition: ${selectedInternship.title}\nCompany: ${selectedInternship.companyName}`);

    const existingUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
    const applicantName = existingUsers.find(u => u.email === user.email);
    const displayName = applicantName ? `${applicantName.firstName || ''} ${applicantName.lastName || ''}`.trim() || user.email : user.email;

    const updatedUsers = existingUsers.map(u => {
      if (u.email === user.email) {
        const applications = u.applications || [];
        applications.push({
          internshipId: selectedInternship.id,
          title: selectedInternship.title,
          companyName: selectedInternship.companyName,
          coverLetter,
          appliedDate: new Date().toISOString(),
          status: 'Pending'
        });
        return { ...u, applications };
      }
      // Notify the employer
      if (u.email === selectedInternship.employerEmail) {
        const employerNotifications = u.employerNotifications || [];
        return {
          ...u,
          employerNotifications: [{
            id: Date.now(),
            applicantEmail: user.email,
            applicantName: displayName,
            internshipTitle: selectedInternship.title,
            internshipId: selectedInternship.id,
            date: new Date().toISOString(),
            isRead: false
          }, ...employerNotifications]
        };
      }
      return u;
    });

    localStorage.setItem('guc_users', JSON.stringify(updatedUsers));
    setSelectedInternship(null);
    setCoverLetter('');
  };

  const uniqueDurations = [...new Set(internships.map(i => i.duration))].filter(Boolean);

  const labelStyle = { display: 'block', marginBottom: '8px', fontWeight: 700, color: D.muted, fontSize: '0.72rem', letterSpacing: '0.05em', textTransform: 'uppercase' };
  const inputStyle = { width: '100%', padding: '11px 15px', borderRadius: D.radius, border: `1px solid ${D.border}`, backgroundColor: D.black3, color: D.white, fontFamily: D.fontBody, fontSize: '0.88rem', outline: 'none', boxSizing: 'border-box' };
  const selectStyle = { ...inputStyle, cursor: 'pointer', appearance: 'none' };

  if (loading) return (
    <div style={{ textAlign: 'center', padding: '100px', color: D.muted, fontFamily: D.fontBody }}>
      Loading opportunities…
    </div>
  );

  return (
    <div style={{ padding: '90px 20px 40px', fontFamily: D.fontBody, backgroundColor: D.black, minHeight: '100vh' }}>
      <div style={{ maxWidth: '1000px', margin: '0 auto' }}>

        {/* Header */}
        <div style={{ marginBottom: '30px' }}>
          <h1 style={{ fontFamily: D.fontBody, color: D.white, margin: '0 0 6px 0', fontSize: '1.8rem', fontWeight: 600 }}>Top job picks for you</h1>
          <p style={{ color: D.muted, fontSize: '0.95rem', margin: 0 }}>
            Based on your profile, preferences, and activity like applies, searches, and saves
          </p>
        </div>

        {/* Filters */}
                {/* Filters */}
        <div style={{
          backgroundColor: D.black2,
          padding: '24px',
          borderRadius: D.radiusLg,
          border: `1px solid ${D.border}`,
          marginBottom: '32px',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '16px',
          alignItems: 'flex-end'
        }}>
          
          <div style={{ flex: 1, minWidth: '240px' }}>
            <label style={labelStyle}>Search</label>
            <div style={{ position: 'relative' }}>
              <svg style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: D.muted, pointerEvents: 'none' }} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
              <input
                type="text"
                placeholder="Search title, skills, or languages..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ ...inputStyle, paddingLeft: '42px' }}
              />
            </div>
          </div>

          {/* Company Name - Dropdown */}
          <div style={{ minWidth: '220px' }}>
            <label style={labelStyle}>Company Name</label>
            <select 
              value={companyFilter} 
              onChange={(e) => setCompanyFilter(e.target.value)} 
              style={selectStyle}
            >
              <option value="">All Companies</option>
              {uniqueCompanies.map(company => (
                <option key={company} value={company}>{company}</option>
              ))}
            </select>
          </div>

          <div style={{ minWidth: '160px' }}>
            <label style={labelStyle}>Duration</label>
            <select value={durationFilter} onChange={(e) => setDurationFilter(e.target.value)} style={selectStyle}>
              <option value="">Any Duration</option>
              {uniqueDurations.map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          <div style={{ minWidth: '160px' }}>
            <label style={labelStyle}>Sort By</label>
            <select value={sortOption} onChange={(e) => setSortOption(e.target.value)} style={selectStyle}>
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>
          </div>
        </div>

        <div style={{ marginBottom: '20px', color: D.muted, fontSize: '0.85rem' }}>
          {filteredInternships.length} internship{filteredInternships.length !== 1 ? 's' : ''} found
        </div>

        {/* Full-width List Cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {filteredInternships.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px', color: D.muted, backgroundColor: D.black2, borderRadius: D.radiusLg, border: `1px solid ${D.border}` }}>
              <h3 style={{ fontFamily: D.fontBody, color: D.white, margin: '0 0 8px 0' }}>No internships found.</h3>
              <p style={{ margin: 0 }}>Try adjusting your filters.</p>
            </div>
          ) : filteredInternships.map((internship) => (
            <div
              key={internship.id}
              onClick={() => setSelectedInternship(internship)}
              style={{
                backgroundColor: D.black2,
                borderRadius: D.radiusLg,
                padding: '24px',
                border: `1px solid ${D.border}`,
                cursor: 'pointer',
                transition: 'all 0.25s ease',
                display: 'flex',
                alignItems: 'center',
                gap: '20px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
              }}
              onMouseEnter={e => { 
                e.currentTarget.style.borderColor = D.gold; 
                e.currentTarget.style.backgroundColor = 'rgba(201,168,76,0.06)'; 
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.3)';
              }}
              onMouseLeave={e => { 
                e.currentTarget.style.borderColor = D.border; 
                e.currentTarget.style.backgroundColor = D.black2; 
                e.currentTarget.style.transform = 'none';
                e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.1)';
              }}
            >
              {/* Company Logo / Avatar */}
              <div style={{ 
                width: '64px', 
                height: '64px', 
                borderRadius: '50%', 
                backgroundColor: D.black3, 
                border: `1px solid ${D.border}`,
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                flexShrink: 0,
                overflow: 'hidden'
              }}>
                <img 
                  src={internship.companyLogo || defaultCompanyPic} 
                  alt={internship.companyName} 
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                />
              </div>

              {/* Info Area */}
              <div style={{ flex: 1 }}>
                <h3 style={{ margin: '0 0 4px 0', fontFamily: D.fontBody, color: D.gold, fontSize: '1.2rem', fontWeight: 600 }}>
                  {internship.title}
                </h3>
                <div style={{ fontSize: '0.95rem', color: D.white, fontWeight: 500, marginBottom: '8px' }}>
                  {internship.companyName} <span style={{ color: D.muted }}>• Cairo (Hybrid)</span>
                </div>
                
                <div style={{ color: D.muted, fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <span>Duration: {internship.duration}</span>
                  <span style={{ color: D.border }}>|</span>
                  <span>Deadline: {internship.deadline}</span>
                  {internship.languages && (
                    <>
                      <span style={{ color: D.border }}>|</span>
                      <span>{internship.languages}</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Detail Modal */}
      {selectedInternship && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000, padding: '20px' }}>
          <div style={{ backgroundColor: D.black2, border: `1px solid ${D.border}`, borderTop: `3px solid ${D.gold}`, borderRadius: D.radiusLg, width: '100%', maxWidth: '680px', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.5)' }}>

            <div style={{ padding: '32px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <h2 style={{ margin: 0, fontFamily: D.fontBody, color: D.white, fontSize: '1.4rem', fontWeight: 700 }}>{selectedInternship.title}</h2>
                <button
                  onClick={() => { setSelectedInternship(null); setCoverLetter(''); }}
                  style={{ fontSize: '22px', background: 'none', border: 'none', cursor: 'pointer', color: D.muted, lineHeight: 1, padding: '4px 8px' }}
                >
                  ×
                </button>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px', marginTop: '12px' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '50%', overflow: 'hidden', border: `1px solid ${D.border}` }}>
                   <img 
                      src={selectedInternship.companyLogo || defaultCompanyPic} 
                      alt="Logo" 
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                   />
                </div>
                <div style={{ color: D.gold, fontWeight: 700, fontSize: '0.9rem', letterSpacing: '0.02em' }}>
                  {selectedInternship.companyName}
                </div>
              </div>

              <div style={{ marginBottom: '24px', lineHeight: '1.7', color: D.muted, fontSize: '0.9rem' }}>
                <div><span style={{ color: D.white, fontWeight: 600 }}>Duration:</span> {selectedInternship.duration}</div>
                <div><span style={{ color: D.white, fontWeight: 600 }}>Deadline:</span> {selectedInternship.deadline}</div>
                <div><span style={{ color: D.white, fontWeight: 600 }}>Languages:</span> {selectedInternship.languages}</div>
              </div>

              <div style={{ marginBottom: '16px' }}>
                <h4 style={{ color: D.white, fontFamily: D.fontBody, marginBottom: '8px', fontWeight: 600 }}>Responsibilities</h4>
                <p style={{ color: D.muted, lineHeight: '1.65', margin: 0, fontSize: '0.88rem' }}>{selectedInternship.responsibilities}</p>
              </div>

              <div style={{ marginBottom: '24px' }}>
                <h4 style={{ color: D.white, fontFamily: D.fontBody, marginBottom: '8px', fontWeight: 600 }}>Required Skills</h4>
                <p style={{ color: D.muted, margin: 0, fontSize: '0.88rem' }}>{selectedInternship.skills}</p>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 700, color: D.muted, fontSize: '0.72rem', letterSpacing: '0.05em', textTransform: 'uppercase' }}>Cover Letter</label>
                <textarea
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  placeholder="Why are you interested in this internship? What makes you a good fit?"
                  rows="6"
                  style={{ width: '100%', padding: '12px 15px', borderRadius: D.radius, border: `1px solid ${D.border}`, backgroundColor: D.black3, color: D.white, fontFamily: D.fontBody, fontSize: '0.88rem', resize: 'vertical', outline: 'none', boxSizing: 'border-box' }}
                />
              </div>
            </div>

            <div style={{ padding: '20px 32px', borderTop: `1px solid ${D.border}`, display: 'flex', gap: '12px' }}>
              <button
                onClick={() => { setSelectedInternship(null); setCoverLetter(''); }}
                style={{ flex: 1, padding: '12px', backgroundColor: 'transparent', color: D.red, border: `1px solid ${D.red}`, borderRadius: D.radius, fontWeight: 700, fontFamily: D.fontBody, cursor: 'pointer', fontSize: '0.88rem' }}
              >
                Cancel
              </button>
              <button
                onClick={handleApply}
                style={{ flex: 1, padding: '12px', backgroundColor: D.gold, color: D.black, border: 'none', borderRadius: D.radius, fontWeight: 700, fontFamily: D.fontBody, cursor: 'pointer', fontSize: '0.88rem' }}
              >
                Submit Application
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default StudentInternshipSearch;