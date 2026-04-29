import React, { useState, useEffect } from 'react';

function ManageInternshipsE({ user, onBack }) {
  const [internships, setInternships] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  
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
    borderRadius: '12px',
    border: '2px solid #f1f5f9',
    backgroundColor: '#ffffff',
    color: '#1e293b',
    fontFamily: "'Space Grotesk', sans-serif",
    fontSize: '1rem',
    boxSizing: 'border-box',
    outline: 'none'
  };

  useEffect(() => {
    const allInternships = JSON.parse(localStorage.getItem('guc_internships')) || [];
    const myInternships = allInternships.filter(item => item.employerEmail === user.email);
    setInternships(myInternships);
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

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this internship?')) {
      const allInternships = JSON.parse(localStorage.getItem('guc_internships')) || [];
      const updatedAll = allInternships.filter(item => item.id !== id);
      localStorage.setItem('guc_internships', JSON.stringify(updatedAll));
      setInternships(updatedAll.filter(item => item.employerEmail === user.email));
    }
  };

  return (
    <div style={{ padding: '40px 20px', maxWidth: '1000px', margin: '0 auto', fontFamily: "'Space Grotesk', sans-serif" }}>
      
      {/* Header Section */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '40px', flexWrap: 'wrap', gap: '20px' }}>
        <div>
          <button 
            onClick={() => onBack()} 
            style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '15px', fontWeight: 'bold', padding: 0 }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
            Back to Profile
          </button>
          <h1 style={{ margin: 0, color: '#0f172a', fontSize: '2.2rem' }}>Manage Internships</h1>
          <p style={{ color: '#64748b', marginTop: '8px' }}>Post and manage opportunities for GUC students.</p>
        </div>
        
        <button 
          onClick={() => handleOpenModal()} 
          style={{ padding: '16px 32px', backgroundColor: '#059669', color: '#ffffff', border: 'none', borderRadius: '16px', fontWeight: '800', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px', boxShadow: '0 10px 25px rgba(5, 150, 105, 0.2)', transition: 'all 0.2s' }}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
          Post Internship
        </button>
      </div>

      {/* Internship Cards */}
      <div style={{ display: 'grid', gap: '24px' }}>
        {internships.length > 0 ? (
          internships.map(item => (
            <div key={item.id} style={{ backgroundColor: 'white', borderRadius: '24px', padding: '32px', border: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 4px 20px rgba(0,0,0,0.04)', flexWrap: 'wrap', gap: '20px', opacity: item.status === 'filled' ? 0.8 : 1 }}>
              
              <div style={{ flex: '1 1 400px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px', flexWrap: 'wrap' }}>
                  <h3 style={{ margin: 0, color: '#0f172a', fontSize: '1.3rem', fontWeight: '700' }}>{item.title}</h3>
                  
                  {/* Status Badge */}
                  <span style={{ 
                    fontSize: '0.65rem', 
                    padding: '4px 10px', 
                    borderRadius: '20px', 
                    fontWeight: '800', 
                    textTransform: 'uppercase',
                    backgroundColor: item.status === 'filled' ? '#f1f5f9' : '#dcfce7',
                    color: item.status === 'filled' ? '#475569' : '#166534',
                    border: `1px solid ${item.status === 'filled' ? '#e2e8f0' : '#bbf7d0'}`
                  }}>
                    {item.status === 'filled' ? '○ Filled' : '● Hiring'}
                  </span>

                  {/* Archive Badge */}
                  {item.isArchived && (
                    <span style={{ 
                      fontSize: '0.65rem', 
                      padding: '4px 10px', 
                      borderRadius: '20px', 
                      fontWeight: '800', 
                      backgroundColor: '#fef9c3', 
                      color: '#854d0e', 
                      border: '1px solid #fef08a'
                    }}>
                      ARCHIVED
                    </span>
                  )}
                </div>
                
                <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap', marginBottom: '18px' }}>
                  <span style={{ fontSize: '0.95em', color: '#64748b', display: 'flex', alignItems: 'center', gap: '6px' }}>🕒 <b>Duration:</b> {item.duration}</span>
                  <span style={{ fontSize: '0.95em', color: '#64748b', display: 'flex', alignItems: 'center', gap: '6px' }}>📅 <b>Deadline:</b> {item.deadline}</span>
                </div>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {item.languages.split(',').map((lang, idx) => (
                    <span key={idx} style={{ fontSize: '0.8em', backgroundColor: '#f8fafc', color: '#475569', padding: '6px 12px', borderRadius: '8px', border: '1px solid #e2e8f0', fontWeight: '600' }}>{lang.trim()}</span>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <button 
                  onClick={() => handleToggleArchive(item.id)} 
                  style={{ 
                    padding: '10px 16px', 
                    backgroundColor: item.isArchived ? '#fef9c3' : '#f1f5f9', 
                    color: item.isArchived ? '#854d0e' : '#475569', 
                    border: 'none', 
                    borderRadius: '10px', 
                    cursor: 'pointer', 
                    fontWeight: 'bold',
                    fontSize: '0.85em'
                  }}
                >
                  {item.isArchived ? '📥 Unarchive' : '📦 Archive'}
                </button>
                <button onClick={() => handleOpenModal(item)} style={{ padding: '10px 20px', backgroundColor: '#f1f5f9', color: '#1e293b', border: 'none', borderRadius: '10px', cursor: 'pointer', fontWeight: 'bold' }}>Edit</button>
                <button onClick={() => handleDelete(item.id)} style={{ padding: '10px 20px', backgroundColor: '#fee2e2', color: '#dc2626', border: 'none', borderRadius: '10px', cursor: 'pointer', fontWeight: 'bold' }}>Delete</button>
              </div>
            </div>
          ))
        ) : (
          <div style={{ textAlign: 'center', padding: '80px 20px', backgroundColor: '#f8fafc', borderRadius: '32px', border: '2px dashed #e2e8f0' }}>
            <p style={{ color: '#64748b', fontSize: '1.2em', marginBottom: '15px' }}>No internships posted yet.</p>
            <button onClick={() => handleOpenModal()} style={{ color: '#059669', background: 'none', border: 'none', textDecoration: 'underline', cursor: 'pointer', fontWeight: 'bold', fontSize: '1.1em' }}>Create your first listing</button>
          </div>
        )}
      </div>

      {/* Modal Popup */}
      {isModalOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div style={{ backgroundColor: 'white', borderRadius: '28px', padding: '40px', width: '100%', maxWidth: '650px', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)' }}>
            <h2 style={{ marginTop: 0, fontSize: '1.8rem', color: '#0f172a', marginBottom: '25px' }}>{editingId ? 'Edit Internship' : 'Post New Internship'}</h2>
            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', color: '#475569' }}>Hiring Status</label>
                <div style={{ display: 'flex', gap: '10px', backgroundColor: '#f1f5f9', padding: '6px', borderRadius: '14px' }}>
                  <button 
                    type="button"
                    onClick={() => setFormData({...formData, status: 'hiring'})}
                    style={{ flex: 1, padding: '10px', borderRadius: '10px', border: 'none', cursor: 'pointer', fontWeight: 'bold', backgroundColor: formData.status === 'hiring' ? '#ffffff' : 'transparent', color: formData.status === 'hiring' ? '#059669' : '#64748b', boxShadow: formData.status === 'hiring' ? '0 2px 8px rgba(0,0,0,0.05)' : 'none' }}
                  >
                    Currently Hiring
                  </button>
                  <button 
                    type="button"
                    onClick={() => setFormData({...formData, status: 'filled'})}
                    style={{ flex: 1, padding: '10px', borderRadius: '10px', border: 'none', cursor: 'pointer', fontWeight: 'bold', backgroundColor: formData.status === 'filled' ? '#ffffff' : 'transparent', color: formData.status === 'filled' ? '#ef4444' : '#64748b', boxShadow: formData.status === 'filled' ? '0 2px 8px rgba(0,0,0,0.05)' : 'none' }}
                  >
                    Position Filled
                  </button>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', color: '#475569' }}>Internship Title</label>
                <input required type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} placeholder="e.g. Software Engineering Intern" style={inputStyle} />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', color: '#475569' }}>Responsibilities</label>
                <textarea required rows="3" value={formData.responsibilities} onChange={e => setFormData({...formData, responsibilities: e.target.value})} placeholder="What will the intern do?" style={{...inputStyle, resize: 'vertical'}} />
              </div>

              <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
                <div style={{ flex: '1 1 200px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', color: '#475569' }}>Duration</label>
                  <input required type="text" value={formData.duration} onChange={e => setFormData({...formData, duration: e.target.value})} placeholder="e.g. 3 Months" style={inputStyle} />
                </div>
                <div style={{ flex: '1 1 200px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', color: '#475569' }}>Deadline</label>
                  <input required type="date" value={formData.deadline} onChange={e => setFormData({...formData, deadline: e.target.value})} onClick={(e) => e.target.showPicker?.()} style={{...inputStyle, cursor: 'pointer'}} />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', color: '#475569' }}>Skills Required</label>
                <input required type="text" value={formData.skills} onChange={e => setFormData({...formData, skills: e.target.value})} placeholder="e.g. Problem Solving, Teamwork" style={inputStyle} />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', color: '#475569' }}>Programming Languages</label>
                <input required type="text" value={formData.languages} onChange={e => setFormData({...formData, languages: e.target.value})} placeholder="e.g. React, Python, Java" style={inputStyle} />
              </div>

              <div style={{ display: 'flex', gap: '15px', marginTop: '15px' }}>
                <button type="submit" style={{ flex: 2, padding: '16px', backgroundColor: '#059669', color: 'white', border: 'none', borderRadius: '14px', fontWeight: 'bold', cursor: 'pointer', fontSize: '1rem' }}>
                  {editingId ? 'Save Changes' : 'Confirm & Post'}
                </button>
                <button type="button" onClick={() => setIsModalOpen(false)} style={{ flex: 1, padding: '16px', backgroundColor: '#f1f5f9', color: '#64748b', border: 'none', borderRadius: '14px', fontWeight: 'bold', cursor: 'pointer', fontSize: '1rem' }}>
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