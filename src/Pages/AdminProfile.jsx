import React, { useState } from 'react';

function AdminProfile({ user, onLogout, setCurrentView }) {
  // States for Create Admin
  const [isCreateAdminOpen, setIsCreateAdminOpen] = useState(false);
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminPassword, setNewAdminPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // States for Viewing Employers
  const [isViewEmployersOpen, setIsViewEmployersOpen] = useState(false);
  const [employersList, setEmployersList] = useState([]);
  const [selectedEmployer, setSelectedEmployer] = useState(null);

  // States for Custom Modals
  const [isApproveSuccessOpen, setIsApproveSuccessOpen] = useState(false);
  const [isRejectConfirmOpen, setIsRejectConfirmOpen] = useState(false);
  const [viewingDocument, setViewingDocument] = useState(null);

  // States for View All Users (Teammate's Code)
  const [isViewUsersOpen, setIsViewUsersOpen] = useState(false);
  const [usersList, setUsersList] = useState([]);

  // States for Course Requests (Teammate's Code)
  const [isViewCourseRequestsOpen, setIsViewCourseRequestsOpen] = useState(false);
  const [courseRequests, setCourseRequests] = useState([]);
  const [pendingRequestsCount, setPendingRequestsCount] = useState(() => {
    const reqs = JSON.parse(localStorage.getItem('guc_course_requests')) || [];
    const lastSeen = parseInt(localStorage.getItem('guc_course_requests_last_seen') || '0');
    const newCount = reqs.filter(r => r.status === 'pending' && r.id > lastSeen).length;
    return newCount;
  });

  const accentColor = '#6366F1';

  const D = {
    black: '#0C0C0C', black2: '#141414', black3: '#1C1C1C',
    border: '#303030', gold: '#C9A84C',
    white: '#F9F6EE', muted: '#888070', muted2: '#5A554A',
    green: '#4CAF76', red: '#D94F4F',
    fontDisplay: "'Lora', Georgia, serif",
    fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
    radius: '14px', radiusLg: '20px',
  };

  // --- LOGIC: CREATE ADMIN ---
  const handleCreateAdmin = () => {
    setError('');
    setSuccess('');

    if (!newAdminEmail || !newAdminPassword) {
      setError('Please fill in all fields.');
      return;
    }

    if (!newAdminEmail.toLowerCase().endsWith('@guc.edu.eg')) {
      setError('Admin email must end with @guc.edu.eg');
      return;
    }

    const existingUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
    const alreadyExists = existingUsers.some(u => u.email.toLowerCase() === newAdminEmail.toLowerCase());

    if (alreadyExists) {
      setError('An account with this email already exists.');
      return;
    }

    const newAdmin = {
      email: newAdminEmail,
      password: newAdminPassword,
      role: 'Administrator'
    };

    existingUsers.push(newAdmin);
    localStorage.setItem('guc_users', JSON.stringify(existingUsers));

    setSuccess(`Admin account created for ${newAdminEmail}`);
    setNewAdminEmail('');
    setNewAdminPassword('');
  };

  // --- LOGIC: FETCH EMPLOYERS ---
  const openEmployersList = () => {
    const existingUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
    const employers = existingUsers.filter(u => u.role === 'Employer');
    setEmployersList(employers);
    setIsViewEmployersOpen(true);
    setSelectedEmployer(null);
  };

  // --- LOGIC: APPROVE EMPLOYER (Instant) ---
  const handleApproveEmployer = () => {
    const existingUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
    const updatedUsers = existingUsers.map(u =>
      u.email === selectedEmployer.email ? { ...u, applicationStatus: 'Approved' } : u
    );
    localStorage.setItem('guc_users', JSON.stringify(updatedUsers));

    setEmployersList(updatedUsers.filter(u => u.role === 'Employer'));
    setSelectedEmployer({ ...selectedEmployer, applicationStatus: 'Approved' });
    setIsApproveSuccessOpen(true);
  };

  // --- LOGIC: REJECT EMPLOYER (Instant) ---
  const openRejectConfirm = () => setIsRejectConfirmOpen(true);

  const executeRejectEmployer = () => {
    const existingUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
    const updatedUsers = existingUsers.filter(u => u.email !== selectedEmployer.email);
    localStorage.setItem('guc_users', JSON.stringify(updatedUsers));

    setEmployersList(updatedUsers.filter(u => u.role === 'Employer'));
    setSelectedEmployer(null);
    setIsRejectConfirmOpen(false);
  };

  // --- LOGIC: DOWNLOAD DOCUMENT ---
  const handleDownloadDocument = (fileName) => {
    const companyName = selectedEmployer?.employerData?.companyName || selectedEmployer?.email;
    const fileContent = `This is a simulated document download for the prototype milestone.\n\nDocument Name: ${fileName}\nCompany Profile: ${companyName}\nStatus: ${selectedEmployer?.applicationStatus || 'Pending'}`;
    const blob = new Blob([fileContent], { type: 'text/plain' });
    const downloadLink = document.createElement("a");
    downloadLink.href = URL.createObjectURL(blob);
    downloadLink.download = `${fileName}_simulated.txt`;
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
  };

  // --- LOGIC: MANAGE ALL USERS (Teammate's Code) ---
  const openUsersList = () => {
    const allUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
    setUsersList(allUsers);
    setIsViewUsersOpen(true);
  };

  const handleToggleActive = (targetEmail) => {
    const allUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
    const updatedUsers = allUsers.map(u => {
      if (u.email === targetEmail) {
        return { ...u, isActive: u.isActive === false ? true : false };
      }
      return u;
    });
    localStorage.setItem('guc_users', JSON.stringify(updatedUsers));
    setUsersList(updatedUsers);
  };

  const closeModal = () => {
    setIsCreateAdminOpen(false);
    setIsViewEmployersOpen(false);
    setSelectedEmployer(null);
    setError('');
    setSuccess('');
    setNewAdminEmail('');
    setNewAdminPassword('');
  };

  const displayEmail = user?.email || 'admin@guc.edu.eg';

  const inputStyle = {
    width: '100%', padding: '12px', paddingRight: '12px', borderRadius: D.radius,
    border: `1px solid ${D.border}`, backgroundColor: D.black3,
    color: D.white, fontFamily: D.fontBody, boxSizing: 'border-box', outline: 'none',
  };

  const actionCard = (onClick, icon, title, subtitle, badge) => (
    <div
      onClick={onClick}
      style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '16px', borderRadius: D.radius, border: `1px solid ${D.border}`, backgroundColor: D.black3, cursor: 'pointer', transition: '0.2s' }}
      onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(201,168,76,0.4)'; e.currentTarget.style.backgroundColor = 'rgba(201,168,76,0.04)'; }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = D.border; e.currentTarget.style.backgroundColor = D.black3; }}
    >
      <div style={{ width: '42px', height: '42px', borderRadius: '10px', backgroundColor: 'rgba(201,168,76,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: D.gold, flexShrink: 0 }}>
        {icon}
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <p style={{ margin: '0 0 3px 0', fontWeight: 700, color: D.white, fontSize: '0.95em', fontFamily: D.fontBody }}>{title}</p>
          {badge > 0 && (
            <span style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '12px', padding: '2px 8px', fontSize: '0.72em', fontWeight: 700 }}>
              {badge}
            </span>
          )}
        </div>
        <p style={{ margin: '0', color: D.muted, fontSize: '0.82em' }}>{subtitle}</p>
      </div>
    </div>
  );

  return (
    <div style={{ padding: '40px 20px', display: 'flex', justifyContent: 'center', fontFamily: D.fontBody, backgroundColor: D.black, minHeight: '100vh' }}>
      <div style={{ backgroundColor: D.black2, borderRadius: '28px', padding: '40px', width: '100%', maxWidth: '600px', boxShadow: '0 8px 40px rgba(0,0,0,0.4)', border: `1px solid ${D.border}`, borderTop: `3px solid ${D.gold}`, textAlign: 'left', boxSizing: 'border-box' }}>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '30px', borderBottom: `1px solid ${D.border}`, paddingBottom: '20px' }}>
          <div style={{ width: '70px', height: '70px', borderRadius: '50%', backgroundColor: 'rgba(201,168,76,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: D.gold, border: `2px solid rgba(201,168,76,0.25)` }}>
            <svg width="35" height="35" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
              <circle cx="12" cy="7" r="4"></circle>
            </svg>
          </div>
          <div>
            <h2 style={{ margin: '0 0 5px 0', color: D.white, fontFamily: D.fontDisplay }}>Admin Dashboard</h2>
            <p style={{ margin: '0', color: D.muted, fontSize: '0.9em' }}>{displayEmail}</p>
          </div>
        </div>

        {/* Action Cards */}
        <h4 style={{ margin: '0 0 16px 0', color: D.muted, fontSize: '0.78em', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Quick Actions</h4>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {actionCard(
            () => setIsCreateAdminOpen(true),
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="8.5" cy="7" r="4"></circle><line x1="20" y1="8" x2="20" y2="14"></line><line x1="23" y1="11" x2="17" y2="11"></line></svg>,
            'Create Admin Account',
            'Add a new administrator to the platform',
            0
          )}

          {actionCard(
            openEmployersList,
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>,
            'Review Employer Applications',
            'Accept or reject pending employers',
            0
          )}

          {actionCard(
            openUsersList,
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line></svg>,
            'View All Users',
            'See all registered members and their roles',
            0
          )}

          {actionCard(
            () => { const reqs = JSON.parse(localStorage.getItem('guc_course_requests')) || []; const pendingOnly = reqs.filter(r => r.status === 'pending'); setCourseRequests(pendingOnly); setIsViewCourseRequestsOpen(true); setPendingRequestsCount(0); const maxId = reqs.length > 0 ? Math.max(...reqs.map(r => r.id)) : 0; localStorage.setItem('guc_course_requests_last_seen', maxId.toString()); },
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>,
            'Course Link Requests',
            'Review instructor course link/unlink requests',
            pendingRequestsCount
          )}

          {actionCard(
            () => setCurrentView('courses'),
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path></svg>,
            'Manage Courses',
            'Create, view, edit and delete courses',
            0
          )}
        </div>

        <div style={{ marginTop: '40px', paddingTop: '20px', borderTop: `1px solid ${D.border}` }}>
          <button onClick={onLogout} style={{ width: '100%', padding: '12px', backgroundColor: 'transparent', color: D.red, border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: '1em', fontFamily: D.fontBody }}>
            Log Out
          </button>
        </div>
      </div>

      {/* --- MODAL: CREATE ADMIN --- */}
      {isCreateAdminOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ backgroundColor: D.black2, padding: '30px', borderRadius: D.radiusLg, borderTop: `3px solid ${D.gold}`, width: '90%', maxWidth: '420px', boxShadow: '0 20px 60px rgba(0,0,0,0.5)', boxSizing: 'border-box', border: `1px solid ${D.border}` }}>
            <h3 style={{ marginTop: 0, marginBottom: '20px', color: D.white, fontFamily: D.fontBody }}>Create New Admin Account</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '6px', color: D.muted, fontSize: '0.78em', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Email</label>
                <input type="email" placeholder="newadmin@guc.edu.eg" value={newAdminEmail} onChange={(e) => setNewAdminEmail(e.target.value)} style={inputStyle} />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '6px', color: D.muted, fontSize: '0.78em', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Password</label>
                <div style={{ position: 'relative' }}>
                  <input type={showPassword ? 'text' : 'password'} placeholder="Password" value={newAdminPassword} onChange={(e) => setNewAdminPassword(e.target.value)} style={{ ...inputStyle, paddingRight: '48px' }} />
                  <span onClick={() => setShowPassword(!showPassword)} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', cursor: 'pointer', color: D.muted }}>
                    {showPassword ? (
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"></path><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>
                    ) : (
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                    )}
                  </span>
                </div>
              </div>
              {error && <p style={{ color: D.red, margin: '0', fontWeight: 700, fontSize: '0.85em' }}>{error}</p>}
              {success && <p style={{ color: D.green, margin: '0', fontWeight: 700, fontSize: '0.85em' }}>{success}</p>}
              <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
                <button onClick={closeModal} style={{ flex: 1, padding: '12px', backgroundColor: 'transparent', color: D.muted, border: `1px solid ${D.border}`, borderRadius: D.radius, cursor: 'pointer', fontWeight: 500, fontFamily: D.fontBody }}>Cancel</button>
                <button onClick={handleCreateAdmin} style={{ flex: 1, padding: '12px', backgroundColor: D.gold, color: D.black, border: 'none', borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody }}>Create</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- MODAL: VIEW EMPLOYERS --- */}
      {isViewEmployersOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ backgroundColor: D.black2, padding: '30px', borderRadius: D.radiusLg, borderTop: `3px solid ${D.gold}`, width: '90%', maxWidth: '500px', maxHeight: '80vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.5)', boxSizing: 'border-box', border: `1px solid ${D.border}` }}>

            {!selectedEmployer ? (
              /* --- 1. THE LIST VIEW --- */
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                  <h3 style={{ margin: 0, color: D.white, fontFamily: D.fontBody }}>Pending Applications</h3>
                  <span style={{ backgroundColor: 'rgba(201,168,76,0.1)', color: D.gold, padding: '4px 10px', borderRadius: '12px', fontSize: '0.8em', fontWeight: 700, border: `1px solid rgba(201,168,76,0.2)` }}>
                    {employersList.length} Total
                  </span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {employersList.length === 0 ? (
                    <p style={{ textAlign: 'center', color: D.muted, fontStyle: 'italic', margin: '20px 0' }}>No employers have registered yet.</p>
                  ) : (
                    employersList.map((emp, index) => {
                      const companyName = emp.employerData?.companyName || emp.companyName || emp.name || 'Company Name Not Set';
                      const isApproved = emp.applicationStatus === 'Approved';

                      return (
                        <div key={index} style={{ padding: '15px', borderRadius: D.radius, border: `1px solid ${D.border}`, backgroundColor: D.black3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                            <span style={{ fontWeight: 700, color: D.white, fontSize: '1.05em' }}>
                              {companyName}
                              {isApproved ? (
                                <span style={{ marginLeft: '10px', fontSize: '0.7em', backgroundColor: 'rgba(76,175,118,0.12)', color: D.green, padding: '3px 8px', borderRadius: '12px', verticalAlign: 'middle', border: `1px solid rgba(76,175,118,0.25)` }}>Approved</span>
                              ) : (
                                <span style={{ marginLeft: '10px', fontSize: '0.7em', backgroundColor: 'rgba(201,168,76,0.1)', color: D.gold, padding: '3px 8px', borderRadius: '12px', verticalAlign: 'middle', border: `1px solid rgba(201,168,76,0.25)` }}>Pending</span>
                              )}
                            </span>
                            <span style={{ color: D.muted, fontSize: '0.9em' }}>{emp.email}</span>
                          </div>
                          <button onClick={() => setSelectedEmployer(emp)} style={{ padding: '8px 14px', backgroundColor: 'transparent', color: D.gold, border: `1px solid ${D.gold}`, borderRadius: '6px', cursor: 'pointer', fontWeight: 700, fontSize: '0.85em', fontFamily: D.fontBody }}>
                            Review
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>

                <button onClick={closeModal} style={{ width: '100%', marginTop: '20px', padding: '12px', backgroundColor: 'transparent', color: D.muted, border: `1px solid ${D.border}`, borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody }}>
                  Close
                </button>
              </>
            ) : (
              /* --- 2. THE DETAILED VIEW --- */
              <>
                <button onClick={() => setSelectedEmployer(null)} style={{ background: 'none', border: 'none', color: D.muted, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px', padding: '0 0 15px 0', fontSize: '0.9em', fontWeight: 700, fontFamily: D.fontBody }}>
                  ← Back to List
                </button>

                <div style={{ paddingBottom: '20px', borderBottom: `1px solid ${D.border}`, marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <h2 style={{ margin: '0 0 5px 0', color: D.white, fontFamily: D.fontDisplay }}>
                      {selectedEmployer.employerData?.companyName || selectedEmployer.companyName || selectedEmployer.name || 'Company Name Not Set'}
                    </h2>
                    <p style={{ margin: '0', color: D.muted, fontSize: '0.95em' }}>{selectedEmployer.email}</p>
                  </div>
                  {selectedEmployer.applicationStatus === 'Approved' && (
                    <span style={{ fontSize: '0.8em', backgroundColor: 'rgba(76,175,118,0.12)', color: D.green, padding: '4px 10px', borderRadius: '12px', fontWeight: 700, border: `1px solid rgba(76,175,118,0.25)` }}>✓ Approved</span>
                  )}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                  <div style={{ padding: '15px', backgroundColor: D.black3, borderRadius: D.radius, border: `1px solid ${D.border}` }}>
                    <span style={{ display: 'block', color: D.muted, fontWeight: 700, marginBottom: '10px', fontSize: '0.78em', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Verification Document</span>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: D.black2, padding: '10px', borderRadius: '6px', border: `1px solid ${D.border}` }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '8px', color: selectedEmployer.verificationDocName || selectedEmployer.employerData?.taxId || selectedEmployer.taxId ? D.white : D.muted2, fontSize: '0.9em', fontWeight: 500 }}>
                          📄 {selectedEmployer.verificationDocName || selectedEmployer.employerData?.taxId || selectedEmployer.taxId || 'Missing Verification PDF'}
                        </span>
                        {(selectedEmployer.verificationDocName || selectedEmployer.employerData?.taxId || selectedEmployer.taxId) && (
                          <div style={{ display: 'flex', gap: '10px' }}>
                            <button onClick={() => setViewingDocument(selectedEmployer.verificationDocName || selectedEmployer.employerData?.taxId || selectedEmployer.taxId)} style={{ background: 'none', border: 'none', color: D.gold, cursor: 'pointer', fontWeight: 700, fontSize: '0.85em', fontFamily: D.fontBody }}>View</button>
                            <button onClick={() => handleDownloadDocument(selectedEmployer.verificationDocName || selectedEmployer.employerData?.taxId || selectedEmployer.taxId)} style={{ background: 'none', border: 'none', color: D.green, cursor: 'pointer', fontWeight: 700, fontSize: '0.85em', fontFamily: D.fontBody }}>Download</button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {selectedEmployer.applicationStatus !== 'Approved' && (
                    <div style={{ display: 'flex', gap: '10px', marginTop: '10px', paddingTop: '20px', borderTop: `1px solid ${D.border}` }}>
                      <button onClick={openRejectConfirm} style={{ flex: 1, padding: '12px', backgroundColor: 'transparent', color: D.red, border: `1px solid ${D.red}`, borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody }}>Reject Employer</button>
                      <button onClick={handleApproveEmployer} style={{ flex: 1, padding: '12px', backgroundColor: D.green, color: D.black, border: 'none', borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody }}>Approve Employer</button>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* --- MODAL: VIEW ALL USERS (Teammate's Code) --- */}
      {isViewUsersOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ backgroundColor: D.black2, padding: '30px', borderRadius: D.radiusLg, borderTop: `3px solid ${D.gold}`, width: '90%', maxWidth: '600px', maxHeight: '80vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.5)', boxSizing: 'border-box', border: `1px solid ${D.border}` }}>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ margin: 0, color: D.white, fontFamily: D.fontBody }}>All Registered Users</h3>
              <span style={{ backgroundColor: 'rgba(201,168,76,0.1)', color: D.gold, padding: '4px 10px', borderRadius: '12px', fontSize: '0.8em', fontWeight: 700, border: `1px solid rgba(201,168,76,0.2)` }}>
                Total: {usersList.length}
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {usersList.length === 0 ? (
                <p style={{ textAlign: 'center', color: D.muted, fontStyle: 'italic' }}>No users registered yet.</p>
              ) : (
                usersList.map((u, index) => {
                  const isActive = u.isActive !== false;
                  return (
                    <div key={index} style={{ padding: '15px', borderRadius: D.radius, border: `1px solid ${D.border}`, backgroundColor: D.black3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <p style={{ margin: '0 0 4px 0', fontWeight: 700, color: D.white, textAlign: 'left' }}>
                          {u.firstName && u.lastName ? `${u.firstName} ${u.lastName}` : u.companyName || 'N/A'}
                        </p>
                        <p style={{ margin: '0', color: D.muted, fontSize: '0.85em', textAlign: 'left' }}>{u.email}</p>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ fontSize: '0.8em', padding: '4px 10px', borderRadius: '12px', fontWeight: 700, backgroundColor: u.role === 'Administrator' ? 'rgba(201,168,76,0.1)' : u.role === 'Employer' ? 'rgba(76,175,118,0.1)' : 'rgba(201,168,76,0.07)', color: u.role === 'Administrator' ? D.gold : u.role === 'Employer' ? D.green : D.muted }}>
                          {u.role}
                        </span>
                        <span style={{ fontSize: '0.8em', padding: '4px 10px', borderRadius: '12px', fontWeight: 700, backgroundColor: isActive ? 'rgba(76,175,118,0.1)' : 'rgba(217,79,79,0.1)', color: isActive ? D.green : D.red }}>
                          {isActive ? 'Active' : 'Inactive'}
                        </span>
                        <button onClick={() => handleToggleActive(u.email)} style={{ padding: '6px 12px', borderRadius: '6px', border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: '0.8em', fontFamily: D.fontBody, backgroundColor: isActive ? D.red : D.green, color: 'white' }}>
                          {isActive ? 'Deactivate' : 'Activate'}
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <button onClick={() => setIsViewUsersOpen(false)} style={{ width: '100%', marginTop: '20px', padding: '12px', backgroundColor: 'transparent', color: D.muted, border: `1px solid ${D.border}`, borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody }}>
              Close
            </button>
          </div>
        </div>
      )}

      {/* --- MODAL: COURSE LINK REQUESTS (Teammate's Code) --- */}
      {isViewCourseRequestsOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ backgroundColor: D.black2, padding: '30px', borderRadius: D.radiusLg, borderTop: `3px solid ${D.gold}`, width: '90%', maxWidth: '550px', maxHeight: '80vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.5)', boxSizing: 'border-box', border: `1px solid ${D.border}` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ margin: 0, color: D.white, fontFamily: D.fontBody }}>Course Link Requests</h3>
              <span style={{ backgroundColor: 'rgba(201,168,76,0.1)', color: D.gold, padding: '4px 10px', borderRadius: '12px', fontSize: '0.8em', fontWeight: 700, border: `1px solid rgba(201,168,76,0.2)` }}>
                {courseRequests.filter(r => r.status === 'pending').length} pending
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {courseRequests.length === 0 ? (
                <p style={{ textAlign: 'center', color: D.muted, fontStyle: 'italic', margin: '20px 0' }}>No requests yet.</p>
              ) : (
                courseRequests.map((req) => (
                  <div key={req.id} style={{ padding: '15px', borderRadius: D.radius, border: `1px solid ${D.border}`, backgroundColor: D.black3 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                      <div>
                        <p style={{ margin: '0 0 4px 0', fontWeight: 700, color: D.white }}>{req.instructorName}</p>
                        <p style={{ margin: '0', color: D.muted, fontSize: '0.85em' }}>{req.instructorEmail}</p>
                      </div>
                      <span style={{ fontSize: '0.8em', padding: '3px 10px', borderRadius: '12px', fontWeight: 700, backgroundColor: req.status === 'pending' ? 'rgba(201,168,76,0.1)' : req.status === 'approved' ? 'rgba(76,175,118,0.1)' : 'rgba(217,79,79,0.1)', color: req.status === 'pending' ? D.gold : req.status === 'approved' ? D.green : D.red }}>
                        {req.status.charAt(0).toUpperCase() + req.status.slice(1)}
                      </span>
                    </div>
                    <p style={{ margin: '0 0 10px 0', fontSize: '0.9em', color: D.muted }}>
                      Wants to <strong style={{ color: D.white }}>{req.type}</strong> course: <strong style={{ color: D.white }}>{req.course}</strong>
                    </p>
                    {req.status === 'pending' && (
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button onClick={() => {
                          const allReqs = JSON.parse(localStorage.getItem('guc_course_requests')) || [];
                          const allUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
                          const updatedReqs = allReqs.map(r => r.id === req.id ? { ...r, status: 'approved' } : r);
                          localStorage.setItem('guc_course_requests', JSON.stringify(updatedReqs));

                          const updatedUsers = allUsers.map(u => {
                            if (u.email === req.instructorEmail) {
                              const currentData = u.profileData || {};
                              const currentCourses = currentData.linkedCourses || ['Bachelor Project'];
                              let newCourses;
                              if (req.type === 'link') {
                                newCourses = currentCourses.includes(req.course) ? currentCourses : [...currentCourses, req.course];
                              } else {
                                newCourses = currentCourses.filter(c => c !== req.course);
                              }
                              return { ...u, profileData: { ...currentData, linkedCourses: newCourses } };
                            }
                            return u;
                          });
                          localStorage.setItem('guc_users', JSON.stringify(updatedUsers));
                          setCourseRequests(updatedReqs.filter(r => r.status === 'pending'));
                        }} style={{ flex: 1, padding: '8px', backgroundColor: D.green, color: D.black, border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 700, fontSize: '0.85em', fontFamily: D.fontBody }}>
                          Accept
                        </button>
                        <button onClick={() => {
                          const allReqs = JSON.parse(localStorage.getItem('guc_course_requests')) || [];
                          const updatedReqs = allReqs.map(r => r.id === req.id ? { ...r, status: 'rejected' } : r);
                          localStorage.setItem('guc_course_requests', JSON.stringify(updatedReqs));
                          setCourseRequests(updatedReqs.filter(r => r.status === 'pending'));
                        }} style={{ flex: 1, padding: '8px', backgroundColor: 'transparent', color: D.red, border: `1px solid ${D.red}`, borderRadius: '6px', cursor: 'pointer', fontWeight: 700, fontSize: '0.85em', fontFamily: D.fontBody }}>
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>

            <button onClick={() => setIsViewCourseRequestsOpen(false)} style={{ width: '100%', marginTop: '20px', padding: '12px', backgroundColor: 'transparent', color: D.muted, border: `1px solid ${D.border}`, borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody }}>
              Close
            </button>
          </div>
        </div>
      )}

      {/* --- MODAL: APPROVE SUCCESS --- */}
      {isApproveSuccessOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100 }}>
          <div style={{ backgroundColor: D.black2, padding: '30px', borderRadius: D.radiusLg, borderTop: `3px solid ${D.green}`, width: '90%', maxWidth: '400px', boxShadow: '0 20px 60px rgba(0,0,0,0.5)', textAlign: 'center', border: `1px solid ${D.border}` }}>
            <div style={{ width: '60px', height: '60px', borderRadius: '50%', backgroundColor: 'rgba(76,175,118,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: D.green, margin: '0 auto 20px' }}>
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
            </div>
            <h3 style={{ marginTop: 0, marginBottom: '10px', color: D.white, fontFamily: D.fontBody }}>Success!</h3>
            <p style={{ color: D.muted, marginBottom: '25px', fontSize: '0.95em', lineHeight: '1.5' }}>
              Employer application successfully approved.
            </p>
            <button onClick={() => setIsApproveSuccessOpen(false)} style={{ width: '100%', padding: '12px', border: 'none', backgroundColor: D.green, color: D.black, borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody }}>
              OK
            </button>
          </div>
        </div>
      )}

      {/* --- MODAL: REJECT CONFIRMATION --- */}
      {isRejectConfirmOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100 }}>
          <div style={{ backgroundColor: D.black2, padding: '30px', borderRadius: D.radiusLg, borderTop: `3px solid ${D.red}`, width: '90%', maxWidth: '400px', boxShadow: '0 20px 60px rgba(0,0,0,0.5)', textAlign: 'center', border: `1px solid ${D.border}` }}>
            <div style={{ width: '60px', height: '60px', borderRadius: '50%', backgroundColor: 'rgba(217,79,79,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: D.red, margin: '0 auto 20px' }}>
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 6h18"></path>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                <line x1="10" y1="11" x2="10" y2="17"></line>
                <line x1="14" y1="11" x2="14" y2="17"></line>
              </svg>
            </div>
            <h3 style={{ marginTop: 0, marginBottom: '10px', color: D.white, fontFamily: D.fontBody }}>Reject Application?</h3>
            <p style={{ color: D.muted, marginBottom: '25px', fontSize: '0.95em', lineHeight: '1.5' }}>
              Are you sure you want to reject this employer's application? This will permanently delete their account data.
            </p>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={() => setIsRejectConfirmOpen(false)} style={{ flex: 1, padding: '12px', border: `1px solid ${D.border}`, backgroundColor: 'transparent', color: D.muted, borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody }}>Cancel</button>
              <button onClick={executeRejectEmployer} style={{ flex: 1, padding: '12px', border: 'none', backgroundColor: D.red, color: 'white', borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody }}>Reject</button>
            </div>
          </div>
        </div>
      )}

      {/* --- MODAL: DOCUMENT VIEWER --- */}
      {viewingDocument && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.88)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1200 }}>
          <div style={{ backgroundColor: D.black2, padding: '25px', borderRadius: D.radiusLg, borderTop: `3px solid ${D.gold}`, width: '90%', maxWidth: '800px', height: '75vh', display: 'flex', flexDirection: 'column', boxSizing: 'border-box', border: `1px solid ${D.border}`, boxShadow: '0 20px 60px rgba(0,0,0,0.6)' }}>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: `1px solid ${D.border}`, paddingBottom: '15px', marginBottom: '20px' }}>
              <div>
                <h3 style={{ margin: '0 0 5px 0', color: D.white, fontFamily: D.fontBody }}>Document Viewer</h3>
                <p style={{ margin: 0, color: D.muted, fontSize: '0.9em', fontFamily: 'monospace' }}>{viewingDocument}</p>
              </div>
              <button onClick={() => setViewingDocument(null)} style={{ background: 'none', border: 'none', fontSize: '2em', cursor: 'pointer', color: D.muted, lineHeight: '1' }}>&times;</button>
            </div>

            <div style={{ flex: 1, backgroundColor: D.black3, borderRadius: D.radius, border: `2px dashed ${D.border}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '20px' }}>
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke={D.muted} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginBottom: '20px' }}>
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                <polyline points="14 2 14 8 20 8"></polyline>
                <line x1="16" y1="13" x2="8" y2="13"></line>
                <line x1="16" y1="17" x2="8" y2="17"></line>
                <polyline points="10 9 9 9 8 9"></polyline>
              </svg>
              <h4 style={{ margin: '0 0 10px 0', color: D.white, fontSize: '1.2em', fontFamily: D.fontBody }}>Previewing: {viewingDocument}</h4>
              <p style={{ margin: 0, color: D.muted, fontSize: '0.95em', maxWidth: '450px', lineHeight: '1.5' }}>
                Because this is a prototype utilizing local browser storage, raw PDF/Image data is not saved to a server. In a full production environment, the actual file contents would be rendered within this frame.
              </p>

              <button onClick={() => handleDownloadDocument(viewingDocument)} style={{ marginTop: '25px', padding: '10px 20px', backgroundColor: D.gold, color: D.black, border: 'none', borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px', fontFamily: D.fontBody }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                Download Test File Instead
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

export default AdminProfile;
