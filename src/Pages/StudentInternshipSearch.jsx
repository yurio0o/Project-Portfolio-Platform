import React, { useState, useEffect } from 'react';

function StudentInternshipSearch({ user, setCurrentView }) {
  const [internships, setInternships] = useState([]);
  const [filteredInternships, setFilteredInternships] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [companyFilter, setCompanyFilter] = useState('');     // Now a text input
  const [durationFilter, setDurationFilter] = useState('');
  const [sortOption, setSortOption] = useState('newest');
  const [selectedInternship, setSelectedInternship] = useState(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [loading, setLoading] = useState(true);

  // Load Internships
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

        // More robust company name detection
        let companyName = "Unknown Company";

        if (employer) {
          companyName = 
            employer.employerData?.companyName || 
            employer.companyName || 
            employer.name || 
            employer.username || 
            "Unknown Company";
        }

        return {
          ...internship,
          companyName: companyName
        };
      });

    setInternships(activeInternships);
    setFilteredInternships(activeInternships);
    setLoading(false);
  };

  // Filters + Search + Sorting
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

    // Company Name Filter (Text Input)
    if (companyFilter.trim()) {
      const term = companyFilter.toLowerCase();
      result = result.filter(i => 
        i.companyName.toLowerCase().includes(term)
      );
    }

    // Duration Filter
    if (durationFilter) {
      result = result.filter(i => i.duration === durationFilter);
    }

    // Sorting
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

    const allNotifs = JSON.parse(localStorage.getItem('guc_notifications')) || [];
    allNotifs.unshift({ id: Date.now(), message: `A student has applied for your internship: ${selectedInternship.title}`, role: 'Employer', targetEmail: selectedInternship.employerEmail, isRead: false, date: new Date().toISOString().split('T')[0] });
    localStorage.setItem('guc_notifications', JSON.stringify(allNotifs));

    const existingUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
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
      return u;
    });

    localStorage.setItem('guc_users', JSON.stringify(updatedUsers));

    setSelectedInternship(null);
    setCoverLetter('');
  };

  const uniqueDurations = [...new Set(internships.map(i => i.duration))].filter(Boolean);

  if (loading) return <div style={{ textAlign: 'center', padding: '100px' }}>Loading opportunities...</div>;

  return (
    <div style={{ padding: '40px 20px', fontFamily: "'Space Grotesk', sans-serif", backgroundColor: '#f8fafc' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>

        {/* Header */}
        <div style={{ marginBottom: '50px', textAlign: 'center' }}>
          <h1 style={{ color: '#0f172a', marginBottom: '18px' }}>Internship Opportunities</h1>
          <p style={{ color: '#64748b', fontSize: '1.05em' }}>
            Discover exciting internships posted by companies
          </p>
        </div>

        {/* Filters */}
        <div style={{ 
          backgroundColor: 'white', 
          padding: '24px', 
          borderRadius: '20px', 
          boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
          marginBottom: '40px',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '16px',
          alignItems: 'end'
        }}>
          <div style={{ flex: 1, minWidth: '260px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#475569' }}>Search</label>
            <input
              type="text"
              placeholder="Search title, skills, or languages..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ width: '100%', padding: '14px', borderRadius: '12px', border: '1px solid #e2e8f0' }}
            />
          </div>

          {/* Company Name - Now a text input */}
          <div style={{ flex: 1, minWidth: '240px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#475569' }}>Company Name</label>
            <input
              type="text"
              placeholder="Type company name..."
              value={companyFilter}
              onChange={(e) => setCompanyFilter(e.target.value)}
              style={{ width: '100%', padding: '14px', borderRadius: '12px', border: '1px solid #e2e8f0' }}
            />
          </div>

          <div style={{ minWidth: '180px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#475569' }}>Duration</label>
            <select value={durationFilter} onChange={(e) => setDurationFilter(e.target.value)} style={{ width: '100%', padding: '14px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
              <option value="">Any Duration</option>
              {uniqueDurations.map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          <div style={{ minWidth: '180px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#475569' }}>Sort By</label>
            <select value={sortOption} onChange={(e) => setSortOption(e.target.value)} style={{ width: '100%', padding: '14px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>
          </div>
        </div>

        <div style={{ marginBottom: '20px', color: '#64748b' }}>
          {filteredInternships.length} internships found
        </div>

        {/* Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))', gap: '24px' }}>
          {filteredInternships.map((internship) => (
            <div
              key={internship.id}
              onClick={() => setSelectedInternship(internship)}
              style={{
                backgroundColor: 'white',
                borderRadius: '24px',
                padding: '28px',
                boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
                border: '1px solid #f1f5f9',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-4px)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
            >
              <div style={{ fontSize: '0.95em', color: '#10b981', fontWeight: '600', marginBottom: '6px' }}>
                {internship.companyName}
              </div>
              <h3 style={{ margin: '0 0 12px 0', color: '#0f172a', fontSize: '1.32em' }}>{internship.title}</h3>

              <div style={{ marginBottom: '16px', color: '#64748b', fontSize: '0.93em' }}>
                <div>🕒 Duration: {internship.duration}</div>
                <div>📅 Deadline: {internship.deadline}</div>
              </div>

              <button style={{ width: '100%', padding: '12px', backgroundColor: '#059669', color: 'white', border: 'none', borderRadius: '12px', fontWeight: 'bold' }}>
                View Details & Apply
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Detail Modal */}
      {selectedInternship && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000, padding: '20px' }}>
          <div style={{ backgroundColor: 'white', borderRadius: '24px', width: '100%', maxWidth: '700px', maxHeight: '90vh', overflowY: 'auto' }}>
            
            <div style={{ padding: '32px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h2 style={{ margin: 0 }}>{selectedInternship.title}</h2>
                <button onClick={() => { setSelectedInternship(null); setCoverLetter(''); }} style={{ fontSize: '28px', background: 'none', border: 'none', cursor: 'pointer' }}>×</button>
              </div>

              <div style={{ color: '#10b981', fontWeight: '600', marginBottom: '20px' }}>
                {selectedInternship.companyName}
              </div>

              <div style={{ marginBottom: '24px', lineHeight: '1.7' }}>
                <strong>Duration:</strong> {selectedInternship.duration}<br />
                <strong>Deadline:</strong> {selectedInternship.deadline}<br />
                <strong>Languages:</strong> {selectedInternship.languages}
              </div>

              <h4 style={{ marginBottom: '10px' }}>Responsibilities</h4>
              <p style={{ color: '#475569', lineHeight: '1.65' }}>{selectedInternship.responsibilities}</p>

              <h4 style={{ margin: '25px 0 10px 0' }}>Required Skills</h4>
              <p>{selectedInternship.skills}</p>

              <div style={{ marginTop: '30px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>Cover Letter</label>
                <textarea
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  placeholder="Why are you interested in this internship? What makes you a good fit?"
                  rows="6"
                  style={{ width: '100%', padding: '14px', borderRadius: '12px', border: '1px solid #e2e8f0', resize: 'vertical' }}
                />
              </div>
            </div>

            <div style={{ padding: '24px 32px', borderTop: '1px solid #e2e8f0', display: 'flex', gap: '12px' }}>
              {/* Changed to Red */}
              <button 
                onClick={() => { setSelectedInternship(null); setCoverLetter(''); }}
                style={{ 
                  flex: 1, 
                  padding: '14px', 
                  backgroundColor: '#ef4444', 
                  color: 'white', 
                  border: 'none', 
                  borderRadius: '12px', 
                  fontWeight: 'bold', 
                  cursor: 'pointer' 
                }}
              >
                Cancel
              </button>

              <button 
                onClick={handleApply}
                style={{ flex: 1, padding: '14px', backgroundColor: '#059669', color: 'white', border: 'none', borderRadius: '12px', fontWeight: 'bold', cursor: 'pointer' }}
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