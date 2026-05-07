import React, { useState, useEffect } from 'react';

const getTheme = (light) => light ? {
  black: '#F7F4ED', black2: '#FFFFFF', black3: '#EFF0E8',
  border: '#DEDAD0', gold: '#A67C1E',
  white: '#1A1714', muted: '#6E6659', muted2: '#ABA498',
  green: '#1A6B3C', red: '#B91C1C',
  fontDisplay: "'Lora', Georgia, serif",
  fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
  radius: '14px', radiusLg: '22px',
} : {
  black: '#0C0C0C', black2: '#141414', black3: '#1C1C1C',
  border: '#303030', gold: '#C9A84C',
  white: '#F9F6EE', muted: '#888070', muted2: '#5A554A',
  green: '#4CAF76', red: '#D94F4F',
  fontDisplay: "'Lora', Georgia, serif",
  fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
  radius: '14px', radiusLg: '22px',
};

function ManageInternshipsE({ user, onBack, autoOpenModal = false, lightMode = false }) {
  const D = getTheme(lightMode);

  const [internships, setInternships] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [viewingApplicants, setViewingApplicants] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [applicantSort, setApplicantSort] = useState('date');
  const [showSuggested, setShowSuggested] = useState(false);
  const [expandedCoverLetter, setExpandedCoverLetter] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    responsibilities: '',
    skills: '',
    duration: '',
    deadline: '',
    languages: '',
    status: 'hiring'
  });

  const inputStyle = {
    width: '100%',
    padding: '14px',
    borderRadius: D.radius,
    border: `1px solid ${D.border}`,
    backgroundColor: D.black3,
    color: D.white,
    fontFamily: D.fontBody,
    fontSize: '1rem',
    boxSizing: 'border-box',
    outline: 'none',
  };

  useEffect(() => {
    const allInternships = JSON.parse(localStorage.getItem('guc_internships')) || [];
    const myInternships = allInternships.filter(item => item.employerEmail === user.email);
    setInternships(myInternships);
    if (autoOpenModal) setIsModalOpen(true);
  }, [user.email]);

  const handleOpenModal = (internship = null) => {
    if (internship) {
      setFormData(internship);
      setEditingId(internship.id);
    } else {
      setFormData({
        title: '',
        responsibilities: '',
        skills: '',
        duration: '',
        deadline: '',
        languages: '',
        status: 'hiring'
      });
      setEditingId(null);
    }
    setIsModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const allInternships = JSON.parse(localStorage.getItem('guc_internships')) || [];
    let updatedAll;

    if (editingId) {
      updatedAll = allInternships.map(item =>
        item.id === editingId ? { ...formData, id: editingId, employerEmail: user.email } : item
      );
    } else {
      const newInternship = { ...formData, id: Date.now(), employerEmail: user.email };
      updatedAll = [newInternship, ...allInternships];
    }

    localStorage.setItem('guc_internships', JSON.stringify(updatedAll));
    setInternships(updatedAll.filter(item => item.employerEmail === user.email));
    setIsModalOpen(false);
  };

  const handleToggleArchive = (id) => {
    const allInternships = JSON.parse(localStorage.getItem('guc_internships')) || [];
    const target = allInternships.find(item => item.id === id);

    const isDeadlinePassed = new Date(target.deadline) < new Date().setHours(0,0,0,0);

    if (!target.isArchived && !isDeadlinePassed) {
      alert("You can only archive an internship once the application deadline has passed.");
      return;
    }

    const updatedAll = allInternships.map(item =>
      item.id === id ? { ...item, isArchived: !item.isArchived } : item
    );

    localStorage.setItem('guc_internships', JSON.stringify(updatedAll));
    setInternships(updatedAll.filter(item => item.employerEmail === user.email));
  };

  const handleMarkComplete = (id) => {
    if (!window.confirm('Mark this internship as completed? Accepted students will see it on their portfolio.')) return;
    const allInternships = JSON.parse(localStorage.getItem('guc_internships')) || [];
    const updatedAll = allInternships.map(item => item.id === id ? { ...item, isCompleted: true } : item);
    localStorage.setItem('guc_internships', JSON.stringify(updatedAll));
    setInternships(updatedAll.filter(item => item.employerEmail === user.email));
  };

  const handleOpenApplicants = (internship) => {
    const allUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
    const employerUser = allUsers.find(u => u.email === user.email);
    const favorites = employerUser?.favorites || [];
    const studentApplicants = allUsers
      .filter(u => u.role === 'Student' && (u.applications || []).some(a => a.internshipId === internship.id))
      .map(u => {
        const application = u.applications.find(a => a.internshipId === internship.id);
        return {
          email: u.email,
          name: u.firstName && u.lastName ? `${u.firstName} ${u.lastName}` : u.email,
          projectCount: (u.projects || []).filter(p => p.visibility === 'public').length,
          coverLetter: application.coverLetter,
          appliedDate: application.appliedDate,
          status: application.status || 'Pending',
          isFavorite: favorites.includes(u.email)
        };
      });
    setApplicants(studentApplicants);
    setViewingApplicants(internship);
    setApplicantSort('date');
    setShowSuggested(false);
    setExpandedCoverLetter(null);
  };

  const handleUpdateStatus = (studentEmail, newStatus) => {
    if (!viewingApplicants) return;
    const allUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
    const allInternships = JSON.parse(localStorage.getItem('guc_internships')) || [];
    const internship = allInternships.find(i => i.id === viewingApplicants.id);
    const employerUser = allUsers.find(u => u.email === user.email);
    const companyName = employerUser?.employerData?.companyName || employerUser?.companyName || 'the company';
    const updatedUsers = allUsers.map(u => {
      if (u.email === studentEmail) {
        const updatedApplications = (u.applications || []).map(a =>
          a.internshipId === viewingApplicants.id ? { ...a, status: newStatus } : a
        );
        let notifications = u.notifications || [];
        if (newStatus === 'Accepted' || newStatus === 'Rejected') {
          notifications = [{
            id: Date.now(),
            message: newStatus === 'Accepted'
              ? `Congratulations! Your application for "${internship?.title}" at ${companyName} has been accepted!`
              : `Your application for "${internship?.title}" at ${companyName} was not selected this time.`,
            type: newStatus.toLowerCase(),
            date: new Date().toISOString(),
            isRead: false
          }, ...notifications];
        }
        return { ...u, applications: updatedApplications, notifications };
      }
      return u;
    });
    localStorage.setItem('guc_users', JSON.stringify(updatedUsers));
    setApplicants(prev => prev.map(a => a.email === studentEmail ? { ...a, status: newStatus } : a));
  };

  const getSortedApplicants = () => {
    let result = showSuggested ? applicants.filter(a => a.isFavorite) : [...applicants];
    if (applicantSort === 'projects') result.sort((a, b) => b.projectCount - a.projectCount);
    else result.sort((a, b) => new Date(b.appliedDate) - new Date(a.appliedDate));
    return result;
  };

  const statusColors = {
    'Pending':   { bg: 'rgba(136,128,112,0.12)', color: '#888070', border: '#303030' },
    'Nominated': { bg: 'rgba(201,168,76,0.1)',   color: '#C9A84C', border: 'rgba(201,168,76,0.3)' },
    'Accepted':  { bg: 'rgba(76,175,118,0.1)',   color: '#4CAF76', border: 'rgba(76,175,118,0.3)' },
    'Rejected':  { bg: 'rgba(217,79,79,0.1)',    color: '#D94F4F', border: 'rgba(217,79,79,0.3)' }
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this internship?')) {
      const allInternships = JSON.parse(localStorage.getItem('guc_internships')) || [];
      const updatedAll = allInternships.filter(item => item.id !== id);
      localStorage.setItem('guc_internships', JSON.stringify(updatedAll));
      setInternships(updatedAll.filter(item => item.employerEmail === user.email));
    }
  };

  return (
    <div style={{ padding: '40px 20px', maxWidth: '1000px', margin: '0 auto', fontFamily: D.fontBody, backgroundColor: D.black, minHeight: '100vh' }}>

      {/* Header Section */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '40px', flexWrap: 'wrap', gap: '20px' }}>
        <div>
          <button
            onClick={() => onBack()}
            style={{ background: 'none', border: 'none', color: D.muted, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '15px', fontWeight: 700, padding: 0, fontFamily: D.fontBody }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
            Back to Profile
          </button>
          <div style={{ width: '44px', height: '2px', backgroundColor: D.gold, marginBottom: '12px' }} />
          <h1 style={{ margin: 0, color: D.white, fontSize: '2rem', fontFamily: D.fontDisplay, letterSpacing: '-1px' }}>Manage Internships</h1>
          <p style={{ color: D.muted, marginTop: '8px', fontSize: '0.9rem' }}>Post and manage opportunities for GUC students.</p>
        </div>

        <button
          onClick={() => handleOpenModal()}
          style={{ padding: '14px 28px', backgroundColor: D.gold, color: D.black, border: 'none', borderRadius: D.radiusLg, fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px', boxShadow: '0 8px 24px rgba(201,168,76,0.25)', transition: 'all 0.2s', fontFamily: D.fontBody }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
          Post Internship
        </button>
      </div>

      {/* Internship Cards */}
      <div style={{ display: 'grid', gap: '20px' }}>
        {internships.length > 0 ? (
          internships.map(item => (
            <div key={item.id} style={{ backgroundColor: D.black2, borderRadius: D.radiusLg, padding: '28px', border: `1px solid ${D.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 4px 20px rgba(0,0,0,0.2)', flexWrap: 'wrap', gap: '20px', opacity: item.status === 'filled' ? 0.7 : 1 }}>

              <div style={{ flex: '1 1 400px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px', flexWrap: 'wrap' }}>
                  <h3 style={{ margin: 0, color: D.white, fontSize: '1.2rem', fontWeight: 700, fontFamily: D.fontDisplay }}>{item.title}</h3>

                  {/* Status Badge */}
                  <span style={{
                    fontSize: '0.65rem',
                    padding: '4px 10px',
                    borderRadius: '20px',
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    backgroundColor: item.status === 'filled' ? 'rgba(136,128,112,0.12)' : 'rgba(76,175,118,0.1)',
                    color: item.status === 'filled' ? D.muted : D.green,
                    border: `1px solid ${item.status === 'filled' ? D.border : 'rgba(76,175,118,0.3)'}`
                  }}>
                    {item.status === 'filled' ? '○ Filled' : '● Hiring'}
                  </span>

                  {/* Archive Badge */}
                  {item.isArchived && (
                    <span style={{
                      fontSize: '0.65rem',
                      padding: '4px 10px',
                      borderRadius: '20px',
                      fontWeight: 800,
                      backgroundColor: 'rgba(201,168,76,0.1)',
                      color: D.gold,
                      border: `1px solid rgba(201,168,76,0.25)`
                    }}>
                      ARCHIVED
                    </span>
                  )}
                </div>

                <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap', marginBottom: '14px' }}>
                  <span style={{ fontSize: '0.9em', color: D.muted, display: 'flex', alignItems: 'center', gap: '6px' }}>🕒 <b style={{ color: D.white }}>Duration:</b> {item.duration}</span>
                  <span style={{ fontSize: '0.9em', color: D.muted, display: 'flex', alignItems: 'center', gap: '6px' }}>📅 <b style={{ color: D.white }}>Deadline:</b> {item.deadline}</span>
                </div>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {item.languages.split(',').map((lang, idx) => (
                    <span key={idx} style={{ fontSize: '0.8em', backgroundColor: D.black3, color: D.muted, padding: '5px 11px', borderRadius: '8px', border: `1px solid ${D.border}`, fontWeight: 600 }}>{lang.trim()}</span>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                <button onClick={() => handleOpenApplicants(item)} style={{ padding: '9px 14px', backgroundColor: 'rgba(201,168,76,0.1)', color: D.gold, border: `1px solid rgba(201,168,76,0.25)`, borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontSize: '0.82em', fontFamily: D.fontBody }}>
                  👥 Applicants
                </button>
                {!item.isCompleted && (
                  <button onClick={() => handleMarkComplete(item.id)} style={{ padding: '9px 14px', backgroundColor: 'rgba(76,175,118,0.1)', color: D.green, border: `1px solid rgba(76,175,118,0.25)`, borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontSize: '0.82em', fontFamily: D.fontBody }}>
                    ✓ Complete
                  </button>
                )}
                {item.isCompleted && (
                  <span style={{ fontSize: '0.75rem', padding: '6px 10px', borderRadius: D.radius, fontWeight: 800, backgroundColor: 'rgba(76,175,118,0.1)', color: D.green, border: `1px solid rgba(76,175,118,0.25)` }}>✓ Done</span>
                )}
                <button
                  onClick={() => handleToggleArchive(item.id)}
                  style={{
                    padding: '9px 14px',
                    backgroundColor: item.isArchived ? 'rgba(201,168,76,0.1)' : D.black3,
                    color: item.isArchived ? D.gold : D.muted,
                    border: `1px solid ${item.isArchived ? 'rgba(201,168,76,0.25)' : D.border}`,
                    borderRadius: D.radius,
                    cursor: 'pointer',
                    fontWeight: 700,
                    fontSize: '0.82em',
                    fontFamily: D.fontBody,
                  }}
                >
                  {item.isArchived ? '📥 Unarchive' : '📦 Archive'}
                </button>
                <button onClick={() => handleOpenModal(item)} style={{ padding: '9px 16px', backgroundColor: D.black3, color: D.white, border: `1px solid ${D.border}`, borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody, fontSize: '0.82em' }}>Edit</button>
                <button onClick={() => handleDelete(item.id)} style={{ padding: '9px 16px', backgroundColor: 'rgba(217,79,79,0.1)', color: D.red, border: `1px solid rgba(217,79,79,0.25)`, borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody, fontSize: '0.82em' }}>Delete</button>
              </div>
            </div>
          ))
        ) : (
          <div style={{ textAlign: 'center', padding: '80px 20px', backgroundColor: D.black2, borderRadius: '28px', border: `2px dashed ${D.border}` }}>
            <p style={{ color: D.muted, fontSize: '1.1em', marginBottom: '15px' }}>No internships posted yet.</p>
            <button onClick={() => handleOpenModal()} style={{ color: D.gold, background: 'none', border: 'none', textDecoration: 'underline', cursor: 'pointer', fontWeight: 700, fontSize: '1em', fontFamily: D.fontBody }}>Create your first listing</button>
          </div>
        )}
      </div>

      {/* Applicants Modal */}
      {viewingApplicants && (() => {
        const favoriteCount = applicants.filter(a => a.isFavorite).length;
        return (
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
            <div style={{ backgroundColor: D.black2, borderRadius: '28px', borderTop: `3px solid ${D.gold}`, padding: '40px', width: '100%', maxWidth: '800px', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 25px 60px rgba(0,0,0,0.5)', border: `1px solid ${D.border}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <div>
                  <h2 style={{ margin: 0, color: D.white, fontFamily: D.fontDisplay }}>Applicants</h2>
                  <p style={{ color: D.muted, margin: '4px 0 0 0', fontSize: '0.9em' }}>{viewingApplicants.title} — {applicants.length} total</p>
                </div>
                <button onClick={() => setViewingApplicants(null)} style={{ fontSize: '28px', background: 'none', border: 'none', cursor: 'pointer', color: D.muted }}>×</button>
              </div>

              <div style={{ display: 'flex', gap: '10px', marginBottom: '24px', flexWrap: 'wrap' }}>
                <button onClick={() => setApplicantSort('date')} style={{ padding: '8px 16px', borderRadius: '10px', border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: '0.85em', fontFamily: D.fontBody, backgroundColor: applicantSort === 'date' ? D.gold : D.black3, color: applicantSort === 'date' ? D.black : D.muted }}>Sort by Date</button>
                <button onClick={() => setApplicantSort('projects')} style={{ padding: '8px 16px', borderRadius: '10px', border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: '0.85em', fontFamily: D.fontBody, backgroundColor: applicantSort === 'projects' ? D.gold : D.black3, color: applicantSort === 'projects' ? D.black : D.muted }}>⭐ Top Contributors</button>
                {favoriteCount > 0 && (
                  <button onClick={() => setShowSuggested(!showSuggested)} style={{ padding: '8px 16px', borderRadius: '10px', border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: '0.85em', fontFamily: D.fontBody, backgroundColor: showSuggested ? '#7c3aed' : 'rgba(124,58,237,0.12)', color: showSuggested ? 'white' : '#9d6cf5' }}>
                    ✨ Suggested ({favoriteCount})
                  </button>
                )}
              </div>

              {getSortedApplicants().length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px', color: D.muted }}>
                  {showSuggested ? 'None of your saved students have applied to this internship.' : 'No applications yet.'}
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {getSortedApplicants().map(applicant => {
                    const sc = statusColors[applicant.status] || statusColors['Pending'];
                    return (
                      <div key={applicant.email} style={{ border: `1px solid ${D.border}`, borderRadius: D.radiusLg, padding: '20px', backgroundColor: D.black3 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                              <span style={{ fontWeight: 700, color: D.white, fontSize: '1.05em' }}>{applicant.name}</span>
                              {applicant.isFavorite && <span style={{ fontSize: '0.7em', padding: '2px 8px', borderRadius: '20px', backgroundColor: 'rgba(124,58,237,0.12)', color: '#9d6cf5', fontWeight: 800 }}>★ Saved</span>}
                            </div>
                            <div style={{ color: D.muted, fontSize: '0.9em' }}>{applicant.email}</div>
                            <div style={{ color: D.muted, fontSize: '0.85em', marginTop: '4px' }}>
                              📁 {applicant.projectCount} public project{applicant.projectCount !== 1 ? 's' : ''} · Applied {new Date(applicant.appliedDate).toLocaleDateString()}
                            </div>
                          </div>
                          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                            <span style={{ fontSize: '0.8em', padding: '4px 12px', borderRadius: '20px', fontWeight: 700, backgroundColor: sc.bg, color: sc.color, border: `1px solid ${sc.border}` }}>{applicant.status}</span>
                            <select value={applicant.status} onChange={e => handleUpdateStatus(applicant.email, e.target.value)} style={{ padding: '8px 12px', borderRadius: '10px', border: `1px solid ${D.border}`, fontSize: '0.85em', cursor: 'pointer', backgroundColor: D.black2, color: D.white, fontFamily: D.fontBody, outline: 'none' }}>
                              <option value="Pending">Pending</option>
                              <option value="Nominated">Nominated</option>
                              <option value="Accepted">Accepted</option>
                              <option value="Rejected">Rejected</option>
                            </select>
                          </div>
                        </div>
                        {applicant.coverLetter && (
                          <div style={{ marginTop: '12px' }}>
                            <button onClick={() => setExpandedCoverLetter(expandedCoverLetter === applicant.email ? null : applicant.email)} style={{ background: 'none', border: 'none', color: D.gold, cursor: 'pointer', fontSize: '0.85em', fontWeight: 600, padding: 0, fontFamily: D.fontBody }}>
                              {expandedCoverLetter === applicant.email ? '▲ Hide' : '▼ View'} Cover Letter
                            </button>
                            {expandedCoverLetter === applicant.email && (
                              <p style={{ marginTop: '8px', color: D.muted, lineHeight: '1.6', padding: '12px', backgroundColor: D.black2, borderRadius: '8px', fontSize: '0.9em', margin: '8px 0 0 0', border: `1px solid ${D.border}` }}>
                                {applicant.coverLetter}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'flex-end' }}>
                <button onClick={() => setViewingApplicants(null)} style={{ padding: '12px 24px', backgroundColor: D.black3, color: D.muted, border: `1px solid ${D.border}`, borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody }}>Close</button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Post / Edit Modal */}
      {isModalOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div style={{ backgroundColor: D.black2, borderRadius: '28px', borderTop: `3px solid ${D.gold}`, padding: '40px', width: '100%', maxWidth: '650px', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 25px 60px rgba(0,0,0,0.5)', border: `1px solid ${D.border}` }}>
            <h2 style={{ marginTop: 0, fontSize: '1.6rem', color: D.white, marginBottom: '25px', fontFamily: D.fontDisplay }}>{editingId ? 'Edit Internship' : 'Post New Internship'}</h2>
            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 700, color: D.muted, fontSize: '0.78em', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Hiring Status</label>
                <div style={{ display: 'flex', gap: '10px', backgroundColor: D.black3, padding: '6px', borderRadius: D.radiusLg, border: `1px solid ${D.border}` }}>
                  <button
                    type="button"
                    onClick={() => setFormData({...formData, status: 'hiring'})}
                    style={{ flex: 1, padding: '10px', borderRadius: D.radius, border: 'none', cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody, backgroundColor: formData.status === 'hiring' ? D.gold : 'transparent', color: formData.status === 'hiring' ? D.black : D.muted, boxShadow: formData.status === 'hiring' ? '0 2px 8px rgba(0,0,0,0.2)' : 'none' }}
                  >
                    Currently Hiring
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({...formData, status: 'filled'})}
                    style={{ flex: 1, padding: '10px', borderRadius: D.radius, border: 'none', cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody, backgroundColor: formData.status === 'filled' ? D.red : 'transparent', color: formData.status === 'filled' ? 'white' : D.muted, boxShadow: formData.status === 'filled' ? '0 2px 8px rgba(0,0,0,0.2)' : 'none' }}
                  >
                    Position Filled
                  </button>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 700, color: D.muted, fontSize: '0.78em', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Internship Title</label>
                <input required type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} placeholder="e.g. Software Engineering Intern" style={inputStyle} />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 700, color: D.muted, fontSize: '0.78em', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Responsibilities</label>
                <textarea required rows="3" value={formData.responsibilities} onChange={e => setFormData({...formData, responsibilities: e.target.value})} placeholder="What will the intern do?" style={{...inputStyle, resize: 'vertical'}} />
              </div>

              <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
                <div style={{ flex: '1 1 200px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: 700, color: D.muted, fontSize: '0.78em', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Duration</label>
                  <input required type="text" value={formData.duration} onChange={e => setFormData({...formData, duration: e.target.value})} placeholder="e.g. 3 Months" style={inputStyle} />
                </div>
                <div style={{ flex: '1 1 200px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: 700, color: D.muted, fontSize: '0.78em', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Deadline</label>
                  <input required type="date" value={formData.deadline} onChange={e => setFormData({...formData, deadline: e.target.value})} onClick={(e) => e.target.showPicker?.()} style={{...inputStyle, cursor: 'pointer', colorScheme: lightMode ? 'light' : 'dark'}} />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 700, color: D.muted, fontSize: '0.78em', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Skills Required</label>
                <input required type="text" value={formData.skills} onChange={e => setFormData({...formData, skills: e.target.value})} placeholder="e.g. Problem Solving, Teamwork" style={inputStyle} />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 700, color: D.muted, fontSize: '0.78em', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Programming Languages</label>
                <input required type="text" value={formData.languages} onChange={e => setFormData({...formData, languages: e.target.value})} placeholder="e.g. React, Python, Java" style={inputStyle} />
              </div>

              <div style={{ display: 'flex', gap: '15px', marginTop: '15px' }}>
                <button type="submit" style={{ flex: 2, padding: '16px', backgroundColor: D.gold, color: D.black, border: 'none', borderRadius: D.radiusLg, fontWeight: 800, cursor: 'pointer', fontSize: '1rem', fontFamily: D.fontBody }}>
                  {editingId ? 'Save Changes' : 'Confirm & Post'}
                </button>
                <button type="button" onClick={() => setIsModalOpen(false)} style={{ flex: 1, padding: '16px', backgroundColor: 'transparent', color: D.muted, border: `1px solid ${D.border}`, borderRadius: D.radiusLg, fontWeight: 700, cursor: 'pointer', fontSize: '1rem', fontFamily: D.fontBody }}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default ManageInternshipsE;
