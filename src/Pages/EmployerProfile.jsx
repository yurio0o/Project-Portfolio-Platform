import React, { useState, useEffect, useRef } from 'react';

const getTheme = (light) => light ? {
  black: '#F7F4ED', black2: '#FFFFFF', black3: '#EFF0E8',
  border: '#DEDAD0', gold: '#A67C1E',
  white: '#1A1714', muted: '#6E6659', muted2: '#ABA498',
  green: '#1A6B3C', red: '#B91C1C',
  fontDisplay: "'Lora', Georgia, serif",
  fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
  radius: '10px', radiusLg: '20px',
} : {
  black: '#0C0C0C', black2: '#141414', black3: '#1C1C1C',
  border: '#303030', gold: '#C9A84C',
  white: '#F9F6EE', muted: '#888070', muted2: '#5A554A',
  green: '#4CAF76', red: '#D94F4F',
  fontDisplay: "'Lora', Georgia, serif",
  fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
  radius: '10px', radiusLg: '20px',
};

const PencilIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
  </svg>
);

/* ─── Image Crop Modal ─── */
function CropModal({ src, previewW, previewH, outputW, outputH, rounded, onApply, onCancel, D, lightMode }) {
  const [zoom, setZoom] = useState(1);
  const [panX, setPanX] = useState(0);
  const [panY, setPanY] = useState(0);
  const [nat, setNat] = useState(null);
  const [dragging, setDragging] = useState(false);
  const lastPos = useRef({ x: 0, y: 0 });

  // Compute base display size that covers the container at zoom=1 (object-cover logic)
  let baseW = previewW;
  let baseH = previewH;
  if (nat) {
    const imgAspect = nat.w / nat.h;
    const conAspect = previewW / previewH;
    if (imgAspect > conAspect) {
      baseH = previewH;
      baseW = baseH * imgAspect;
    } else {
      baseW = previewW;
      baseH = baseW / imgAspect;
    }
  }

  // Clamp pan so image always covers the container
  const maxPanX = Math.max(0, (baseW * zoom - previewW) / 2);
  const maxPanY = Math.max(0, (baseH * zoom - previewH) / 2);
  const cpx = Math.max(-maxPanX, Math.min(maxPanX, panX));
  const cpy = Math.max(-maxPanY, Math.min(maxPanY, panY));

  // Image top-left position inside the container
  const imgLeft = (previewW - baseW * zoom) / 2 + cpx;
  const imgTop = (previewH - baseH * zoom) / 2 + cpy;

  const startDrag = (e) => {
    setDragging(true);
    lastPos.current = { x: e.clientX, y: e.clientY };
  };
  const moveDrag = (e) => {
    if (!dragging) return;
    setPanX(p => p + (e.clientX - lastPos.current.x));
    setPanY(p => p + (e.clientY - lastPos.current.y));
    lastPos.current = { x: e.clientX, y: e.clientY };
  };
  const endDrag = () => setDragging(false);

  const onWheel = (e) => {
    e.preventDefault();
    setZoom(z => Math.max(1, Math.min(4, z - e.deltaY * 0.004)));
  };

  const handleApply = () => {
    if (!nat) return;
    const canvas = document.createElement('canvas');
    canvas.width = outputW;
    canvas.height = outputH;
    const ctx = canvas.getContext('2d');
    const img = new Image();
    img.onload = () => {
      // Map visible container rect → source rect in natural image pixels
      const scaleToNat = nat.w / baseW;
      // Top-left of visible area in base-image coords
      const srcLeft = -imgLeft / zoom;
      const srcTop = -imgTop / zoom;
      const srcW = (previewW / zoom) * scaleToNat;
      const srcH = (previewH / zoom) * scaleToNat;
      const srcX = srcLeft * scaleToNat;
      const srcY = srcTop * scaleToNat;
      ctx.drawImage(img, srcX, srcY, srcW, srcH, 0, 0, outputW, outputH);
      onApply(canvas.toDataURL('image/jpeg', 0.92));
    };
    img.src = src;
  };

  return (
    <div
      style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.88)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100, padding: '20px' }}
      onMouseMove={moveDrag}
      onMouseUp={endDrag}
      onMouseLeave={endDrag}
    >
      <div style={{ backgroundColor: D.black2, borderRadius: '20px', padding: '28px', border: `1px solid ${D.border}`, width: '100%', maxWidth: previewW + 80, boxShadow: '0 24px 64px rgba(0,0,0,0.6)' }}>
        <h3 style={{ margin: '0 0 4px', color: D.white, fontFamily: D.fontBody, fontWeight: 700, fontSize: '1rem' }}>Adjust Image</h3>
        <p style={{ margin: '0 0 16px', color: D.muted, fontSize: '0.79rem' }}>Drag to reposition · Scroll or slide to zoom</p>

        {/* Preview */}
        <div
          style={{ width: previewW, height: previewH, overflow: 'hidden', position: 'relative', borderRadius: rounded ? '50%' : '12px', cursor: dragging ? 'grabbing' : 'grab', userSelect: 'none', border: `2px solid ${D.border}`, margin: '0 auto', backgroundColor: D.black3 }}
          onMouseDown={startDrag}
          onWheel={onWheel}
        >
          <img
            src={src}
            alt="crop"
            onLoad={e => setNat({ w: e.target.naturalWidth, h: e.target.naturalHeight })}
            style={{ position: 'absolute', left: imgLeft, top: imgTop, width: baseW * zoom, height: baseH * zoom, pointerEvents: 'none', userSelect: 'none', draggable: 'false' }}
          />
          {/* Guide overlay */}
          {!rounded && (
            <div style={{ position: 'absolute', inset: 0, boxShadow: 'inset 0 0 0 1px rgba(201,168,76,0.4)', borderRadius: '12px', pointerEvents: 'none' }} />
          )}
        </div>

        {/* Zoom slider */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '16px' }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={D.muted} strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input
            type="range" min="1" max="4" step="0.01" value={zoom}
            onChange={e => setZoom(parseFloat(e.target.value))}
            style={{ flex: 1, accentColor: D.gold, cursor: 'pointer' }}
          />
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={D.muted} strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg>
          <span style={{ color: D.muted, fontSize: '0.78rem', minWidth: '36px', textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{Math.round(zoom * 100)}%</span>
        </div>

        {/* Buttons */}
        <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
          <button onClick={onCancel} style={{ flex: 1, padding: '11px', border: `1px solid ${D.border}`, backgroundColor: 'transparent', color: D.muted, borderRadius: '10px', cursor: 'pointer', fontWeight: 600, fontFamily: D.fontBody, fontSize: '0.9rem' }}>Cancel</button>
          <button onClick={handleApply} style={{ flex: 2, padding: '11px', border: 'none', backgroundColor: D.gold, color: lightMode ? '#FFFFFF' : '#0C0C0C', borderRadius: '10px', cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody, fontSize: '0.9rem' }}>Apply</button>
        </div>
      </div>
    </div>
  );
}

/* ─── Main Component ─── */
function EmployerProfile({ user, onLogout, setCurrentView, lightMode = false }) {
  const [profile, setProfile] = useState({
    companyName: '', biography: '', address: '',
    contactInfo: '', companyEmail: '', mapLocation: '',
    profilePic: null, bannerPic: null,
  });
  const [editingField, setEditingField] = useState(null);
  const [draftValue, setDraftValue] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isMapModalOpen, setIsMapModalOpen] = useState(false);
  const [isConfirmDeleteOpen, setIsConfirmDeleteOpen] = useState(false);
  // Image crop state
  const [cropTarget, setCropTarget] = useState(null); // null | 'banner' | 'logo'
  const [cropSrc, setCropSrc] = useState(null);

  const D = getTheme(lightMode);

  useEffect(() => {
    if (user?.email) {
      const existingUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
      const currentUser = existingUsers.find(u => u.email === user.email);
      if (currentUser) {
        const registeredName = currentUser.companyName || currentUser.name || currentUser.username || '';
        if (currentUser.employerData) {
          setProfile({ ...currentUser.employerData, companyName: currentUser.employerData.companyName || registeredName });
        } else {
          setProfile(prev => ({ ...prev, companyName: registeredName }));
        }
      }
    }
  }, [user]);

  const persist = (updated) => {
    const existingUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
    const updatedUsers = existingUsers.map(u => u.email === user.email ? { ...u, employerData: updated } : u);
    localStorage.setItem('guc_users', JSON.stringify(updatedUsers));
  };

  const startEdit = (field, value) => { setEditingField(field); setDraftValue(value || ''); };
  const cancelEdit = () => { setEditingField(null); setDraftValue(''); };
  const saveField = () => {
    const updated = { ...profile, [editingField]: draftValue };
    setProfile(updated);
    persist(updated);
    setEditingField(null);
    setDraftValue('');
    setSuccessMessage('Saved.');
    setTimeout(() => setSuccessMessage(''), 2000);
  };

  const confirmLocation = () => {
    const mockLat = (30.0 + Math.random() * 0.05).toFixed(4);
    const mockLng = (31.4 + Math.random() * 0.05).toFixed(4);
    setDraftValue(`${mockLat}° N, ${mockLng}° E`);
    setIsMapModalOpen(false);
  };

  const executeDelete = () => {
    const existingUsers = JSON.parse(localStorage.getItem('guc_users')) || [];
    const currentUser = existingUsers.find(u => u.email === user.email);
    const registeredName = currentUser ? (currentUser.companyName || currentUser.name || '') : '';
    const cleared = { companyName: registeredName, biography: '', address: '', contactInfo: '', companyEmail: '', mapLocation: '', profilePic: null, bannerPic: null };
    persist(cleared);
    setProfile(cleared);
    setEditingField(null);
    setIsConfirmDeleteOpen(false);
    setSuccessMessage('Company data cleared.');
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  // Open file picker → read raw file → show crop modal
  const handleFileChange = (field, file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setCropSrc(reader.result);
      setCropTarget(field);
    };
    reader.readAsDataURL(file);
  };

  // After crop modal applies
  const handleCropApply = (dataUrl) => {
    const updated = { ...profile, [cropTarget]: dataUrl };
    setProfile(updated);
    persist(updated);
    setCropTarget(null);
    setCropSrc(null);
  };

  const handleCropCancel = () => {
    setCropTarget(null);
    setCropSrc(null);
  };

  const displayEmail = user?.email || 'hr@company.com';

  const inputStyle = {
    width: '100%', padding: '10px 14px', borderRadius: D.radius,
    border: `1px solid ${D.border}`, backgroundColor: D.black3,
    color: D.white, fontFamily: D.fontBody, fontSize: '0.92rem',
    boxSizing: 'border-box', outline: 'none',
  };

  const rowStyle = {
    display: 'flex', alignItems: 'flex-start', gap: '20px',
    padding: '16px 0', borderBottom: `1px solid ${D.border}`,
  };

  const rowLabelStyle = {
    display: 'flex', alignItems: 'center', gap: '10px',
    width: '180px', flexShrink: 0,
    color: D.muted, fontSize: '0.88rem', fontWeight: 600,
  };

  const pencilBtnStyle = {
    background: 'none', border: 'none', cursor: 'pointer',
    color: D.muted, padding: '4px 6px', borderRadius: '6px',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    flexShrink: 0, lineHeight: 1, transition: 'color 0.15s',
  };

  const saveCancelRow = () => (
    <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
      <button onClick={cancelEdit} style={{ padding: '6px 14px', borderRadius: D.radius, cursor: 'pointer', fontFamily: D.fontBody, fontSize: '0.82rem', fontWeight: 600, border: `1px solid ${D.border}`, backgroundColor: 'transparent', color: D.muted }}>Cancel</button>
      <button onClick={saveField} style={{ padding: '6px 16px', borderRadius: D.radius, cursor: 'pointer', fontFamily: D.fontBody, fontSize: '0.82rem', fontWeight: 700, border: 'none', backgroundColor: D.gold, color: lightMode ? '#FFFFFF' : '#0C0C0C' }}>Save</button>
    </div>
  );

  return (
    <div style={{ backgroundColor: D.black, minHeight: '100vh', fontFamily: D.fontBody }}>

      {/* ── BANNER ── */}
      <div
        style={{ position: 'relative', width: '100%', height: '210px', backgroundColor: D.black2, backgroundImage: profile.bannerPic ? `url(${profile.bannerPic})` : 'none', backgroundSize: 'cover', backgroundPosition: 'center', cursor: 'pointer', borderBottom: `1px solid ${D.border}` }}
        onClick={() => document.getElementById('bannerInput').click()}
        onMouseEnter={e => e.currentTarget.querySelector('.banner-ov').style.opacity = '1'}
        onMouseLeave={e => e.currentTarget.querySelector('.banner-ov').style.opacity = '0'}
      >
        {profile.bannerPic && <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '90px', background: 'linear-gradient(to bottom, transparent, rgba(0,0,0,0.45))', pointerEvents: 'none' }} />}

        <div className="banner-ov" style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.38)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0, transition: 'opacity 0.2s', gap: '8px', color: '#F9F6EE', fontWeight: 600, fontSize: '0.88rem' }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
          Change Banner
        </div>

        <input id="bannerInput" type="file" accept="image/*" style={{ display: 'none' }}
          onChange={e => handleFileChange('bannerPic', e.target.files[0])} />

        {profile.bannerPic && (
          <button
            onClick={e => { e.stopPropagation(); const u = { ...profile, bannerPic: null }; setProfile(u); persist(u); }}
            style={{ position: 'absolute', top: '12px', right: '14px', background: 'rgba(0,0,0,0.55)', border: 'none', borderRadius: '6px', color: '#F9F6EE', cursor: 'pointer', padding: '4px 10px', fontSize: '0.75rem', fontWeight: 600, fontFamily: D.fontBody }}
          >
            Remove banner
          </button>
        )}
      </div>

      {/* ── CONTENT ── */}
      <div style={{ maxWidth: '900px', margin: '0 auto', padding: '0 52px 80px' }}>

        {/* ── PROFILE HEADER ── */}
        <div style={{ display: 'flex', alignItems: 'flex-start' }}>
          <div style={{ position: 'relative', marginTop: '-44px' }}>
            <div
              style={{ position: 'relative', width: '88px', height: '88px', cursor: 'pointer', borderRadius: '18px', border: `3px solid ${D.black}` }}
              onClick={() => document.getElementById('logoInput').click()}
              onMouseEnter={e => e.currentTarget.querySelector('.logo-ov').style.opacity = '1'}
              onMouseLeave={e => e.currentTarget.querySelector('.logo-ov').style.opacity = '0'}
            >
              {profile.profilePic ? (
                <img src={profile.profilePic} alt="Logo" style={{ width: '88px', height: '88px', borderRadius: '16px', objectFit: 'cover', display: 'block' }} />
              ) : (
                <div style={{ width: '88px', height: '88px', borderRadius: '16px', backgroundColor: 'rgba(201,168,76,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: D.gold }}>
                  <svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>
                </div>
              )}
              <div className="logo-ov" style={{ position: 'absolute', inset: 0, borderRadius: '16px', backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0, transition: 'opacity 0.2s' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
              </div>
              <input id="logoInput" type="file" accept="image/*" style={{ display: 'none' }}
                onChange={e => handleFileChange('profilePic', e.target.files[0])} />
            </div>
            {profile.profilePic && (
              <span onClick={() => { const u = { ...profile, profilePic: null }; setProfile(u); persist(u); }}
                style={{ display: 'block', marginTop: '5px', fontSize: '0.72rem', color: D.red, cursor: 'pointer', textDecoration: 'underline', textAlign: 'center' }}>
                Remove
              </span>
            )}
          </div>
        </div>

        {/* ── NAME + EMAIL ── */}
        <div style={{ marginTop: '18px' }}>
          {editingField === 'companyName' ? (
            <div>
              <input type="text" value={draftValue} onChange={e => setDraftValue(e.target.value)} placeholder="Company Name"
                style={{ ...inputStyle, fontSize: '1.5rem', fontFamily: D.fontDisplay, fontWeight: 700, padding: '8px 14px' }} />
              {saveCancelRow()}
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <h1 style={{ margin: 0, fontFamily: D.fontDisplay, fontWeight: 700, fontSize: '1.75rem', color: D.white }}>
                {profile.companyName || 'Company Name Not Set'}
              </h1>
              <button onClick={() => startEdit('companyName', profile.companyName)} style={pencilBtnStyle}
                onMouseEnter={e => e.currentTarget.style.color = D.gold}
                onMouseLeave={e => e.currentTarget.style.color = D.muted}>
                <PencilIcon />
              </button>
            </div>
          )}
          <p style={{ margin: '6px 0 0', color: D.muted, fontSize: '0.9rem' }}>{displayEmail}</p>

          {profile.mapLocation && editingField !== 'mapLocation' && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', marginTop: '10px', backgroundColor: 'rgba(201,168,76,0.1)', color: D.gold, padding: '5px 12px', borderRadius: '20px', fontSize: '0.82rem', fontWeight: 700, border: '1px solid rgba(201,168,76,0.2)' }}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
              {profile.mapLocation}
            </span>
          )}
        </div>

        {successMessage && (
          <div style={{ marginTop: '16px', padding: '11px 16px', borderRadius: D.radius, backgroundColor: 'rgba(76,175,118,0.1)', border: '1px solid rgba(76,175,118,0.3)', color: D.green, fontWeight: 600, fontSize: '0.88rem' }}>
            {successMessage}
          </div>
        )}

        <div style={{ height: '1px', backgroundColor: D.border, margin: '28px 0' }} />

        {/* ── ABOUT ── */}
        <section style={{ marginBottom: '32px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
            <h3 style={{ margin: 0, fontFamily: D.fontDisplay, fontWeight: 600, fontSize: '1.1rem', color: D.white }}>About</h3>
            {editingField !== 'biography' && (
              <button onClick={() => startEdit('biography', profile.biography)} style={pencilBtnStyle}
                onMouseEnter={e => e.currentTarget.style.color = D.gold}
                onMouseLeave={e => e.currentTarget.style.color = D.muted}>
                <PencilIcon />
              </button>
            )}
          </div>
          {editingField === 'biography' ? (
            <>
              <textarea value={draftValue} onChange={e => setDraftValue(e.target.value)} placeholder="Describe your company, its mission, and what makes it a great place to work..." rows={4} style={{ ...inputStyle, resize: 'vertical', lineHeight: '1.6' }} />
              {saveCancelRow()}
            </>
          ) : (
            <p style={{ margin: 0, color: profile.biography ? D.muted : D.muted2, lineHeight: '1.75', fontSize: '0.95rem' }}>
              {profile.biography || 'No company biography added yet.'}
            </p>
          )}
        </section>

        <div style={{ height: '1px', backgroundColor: D.border, marginBottom: '28px' }} />

        {/* ── DETAILS ── */}
        <section>
          <h3 style={{ margin: '0 0 4px', fontFamily: D.fontDisplay, fontWeight: 600, fontSize: '1.1rem', color: D.white }}>Details</h3>

          {/* Contact */}
          <div style={rowStyle}>
            <div style={rowLabelStyle}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.99 12a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.92 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 8.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
              Contact
            </div>
            <div style={{ flex: 1 }}>
              {editingField === 'contactInfo' ? (
                <>
                  <input type="text" value={draftValue} onChange={e => setDraftValue(e.target.value)} placeholder="Phone number or email" style={inputStyle} />
                  {saveCancelRow()}
                </>
              ) : (
                <span style={{ color: profile.contactInfo ? D.white : D.muted2, fontSize: '0.92rem' }}>{profile.contactInfo || 'Not specified'}</span>
              )}
            </div>
            {editingField !== 'contactInfo' && (
              <button onClick={() => startEdit('contactInfo', profile.contactInfo)} style={pencilBtnStyle}
                onMouseEnter={e => e.currentTarget.style.color = D.gold}
                onMouseLeave={e => e.currentTarget.style.color = D.muted}>
                <PencilIcon />
              </button>
            )}
          </div>

          {/* Email */}
          <div style={rowStyle}>
            <div style={rowLabelStyle}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
              Email
            </div>
            <div style={{ flex: 1 }}>
              {editingField === 'companyEmail' ? (
                <>
                  <input type="email" value={draftValue} onChange={e => setDraftValue(e.target.value)} placeholder="company@example.com" style={inputStyle} />
                  {saveCancelRow()}
                </>
              ) : (
                <span style={{ color: profile.companyEmail ? D.white : D.muted2, fontSize: '0.92rem' }}>{profile.companyEmail || 'Not specified'}</span>
              )}
            </div>
            {editingField !== 'companyEmail' && (
              <button onClick={() => startEdit('companyEmail', profile.companyEmail)} style={pencilBtnStyle}
                onMouseEnter={e => e.currentTarget.style.color = D.gold}
                onMouseLeave={e => e.currentTarget.style.color = D.muted}>
                <PencilIcon />
              </button>
            )}
          </div>

          {/* Address */}
          <div style={rowStyle}>
            <div style={rowLabelStyle}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
              Address
            </div>
            <div style={{ flex: 1 }}>
              {editingField === 'address' ? (
                <>
                  <input type="text" value={draftValue} onChange={e => setDraftValue(e.target.value)} placeholder="e.g. 5th Settlement, New Cairo" style={inputStyle} />
                  {saveCancelRow()}
                </>
              ) : (
                <span style={{ color: profile.address ? D.white : D.muted2, fontSize: '0.92rem' }}>{profile.address || 'Not specified'}</span>
              )}
            </div>
            {editingField !== 'address' && (
              <button onClick={() => startEdit('address', profile.address)} style={pencilBtnStyle}
                onMouseEnter={e => e.currentTarget.style.color = D.gold}
                onMouseLeave={e => e.currentTarget.style.color = D.muted}>
                <PencilIcon />
              </button>
            )}
          </div>

          {/* Location */}
          <div style={{ ...rowStyle, borderBottom: 'none' }}>
            <div style={rowLabelStyle}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
              Location
            </div>
            <div style={{ flex: 1 }}>
              {editingField === 'mapLocation' ? (
                <>
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <input type="text" readOnly value={draftValue} placeholder="No location pinned yet"
                      style={{ ...inputStyle, flex: 1, color: draftValue ? D.white : D.muted2, cursor: 'default' }} />
                    <button onClick={() => setIsMapModalOpen(true)}
                      style={{ padding: '10px 16px', backgroundColor: '#4285F4', color: 'white', border: 'none', borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody, display: 'flex', alignItems: 'center', gap: '6px', whiteSpace: 'nowrap', fontSize: '0.85rem' }}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                      Open Map
                    </button>
                  </div>
                  {saveCancelRow()}
                </>
              ) : (
                profile.mapLocation ? (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', backgroundColor: 'rgba(201,168,76,0.1)', color: D.gold, padding: '5px 12px', borderRadius: '20px', fontSize: '0.82rem', fontWeight: 700, border: '1px solid rgba(201,168,76,0.2)' }}>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                    {profile.mapLocation}
                  </span>
                ) : (
                  <span style={{ color: D.muted2, fontSize: '0.92rem' }}>Not selected</span>
                )
              )}
            </div>
            {editingField !== 'mapLocation' && (
              <button onClick={() => startEdit('mapLocation', profile.mapLocation)} style={pencilBtnStyle}
                onMouseEnter={e => e.currentTarget.style.color = D.gold}
                onMouseLeave={e => e.currentTarget.style.color = D.muted}>
                <PencilIcon />
              </button>
            )}
          </div>

          {/* Danger zone */}
          <div style={{ marginTop: '32px', paddingTop: '24px', borderTop: `1px solid ${D.border}` }}>
            <button onClick={() => setIsConfirmDeleteOpen(true)}
              style={{ padding: '10px 22px', backgroundColor: 'transparent', color: D.red, border: `1px solid ${D.red}`, borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody, fontSize: '0.88rem', transition: '0.15s' }}
              onMouseEnter={e => e.currentTarget.style.backgroundColor = 'rgba(217,79,79,0.08)'}
              onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}>
              Remove All Company Data
            </button>
          </div>
        </section>
      </div>

      {/* ── CROP MODAL — Banner ── */}
      {cropTarget === 'bannerPic' && cropSrc && (
        <CropModal
          src={cropSrc}
          previewW={560} previewH={130}
          outputW={900} outputH={210}
          rounded={false}
          onApply={handleCropApply}
          onCancel={handleCropCancel}
          D={D} lightMode={lightMode}
        />
      )}

      {/* ── CROP MODAL — Logo ── */}
      {cropTarget === 'profilePic' && cropSrc && (
        <CropModal
          src={cropSrc}
          previewW={220} previewH={220}
          outputW={220} outputH={220}
          rounded={false}
          onApply={handleCropApply}
          onCancel={handleCropCancel}
          D={D} lightMode={lightMode}
        />
      )}

      {/* ── MAP MODAL ── */}
      {isMapModalOpen && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ backgroundColor: D.black2, padding: '30px', borderRadius: D.radiusLg, borderTop: `3px solid ${D.gold}`, width: '90%', maxWidth: '700px', boxShadow: '0 20px 60px rgba(0,0,0,0.5)', border: `1px solid ${D.border}` }}>
            <h3 style={{ marginTop: 0, marginBottom: '5px', color: D.white, fontFamily: D.fontBody }}>Select Company Location</h3>
            <p style={{ color: D.muted, marginBottom: '20px', fontSize: '0.9rem' }}>Drag the map and use <b>+</b> / <b>−</b> to position your pin, then confirm.</p>
            <div style={{ position: 'relative', width: '100%', height: '380px', borderRadius: D.radius, overflow: 'hidden', border: `1px solid ${D.border}` }}>
              <iframe width="100%" height="100%" frameBorder="0" scrolling="no" marginHeight="0" marginWidth="0"
                src="https://www.openstreetmap.org/export/embed.html?bbox=31.2,29.95,31.6,30.15&layer=mapnik"
                style={{ pointerEvents: 'auto' }} />
              <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -100%)', pointerEvents: 'none' }}>
                <svg width="32" height="32" viewBox="0 0 24 32" fill="#ea4335" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 0C5.373 0 0 5.373 0 12c0 9 12 20 12 20s12-11 12-20C24 5.373 18.627 0 12 0z" />
                  <circle cx="12" cy="12" r="4" fill="white" />
                </svg>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
              <button onClick={() => setIsMapModalOpen(false)} style={{ padding: '10px 18px', border: `1px solid ${D.border}`, backgroundColor: 'transparent', color: D.muted, borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody }}>Cancel</button>
              <button onClick={confirmLocation} style={{ padding: '10px 22px', border: 'none', backgroundColor: D.gold, color: lightMode ? '#FFFFFF' : '#0C0C0C', borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody }}>Confirm Pin</button>
            </div>
          </div>
        </div>
      )}

      {/* ── DELETE CONFIRM ── */}
      {isConfirmDeleteOpen && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ backgroundColor: D.black2, padding: '32px', borderRadius: D.radiusLg, borderTop: `3px solid ${D.red}`, width: '90%', maxWidth: '400px', boxShadow: '0 20px 60px rgba(0,0,0,0.5)', textAlign: 'center', border: `1px solid ${D.border}` }}>
            <div style={{ width: '60px', height: '60px', borderRadius: '50%', backgroundColor: 'rgba(217,79,79,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: D.red, margin: '0 auto 20px' }}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                <line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/>
              </svg>
            </div>
            <h3 style={{ marginTop: 0, marginBottom: '10px', color: D.white, fontFamily: D.fontBody }}>Remove Company Data?</h3>
            <p style={{ color: D.muted, marginBottom: '25px', fontSize: '0.92rem', lineHeight: '1.55' }}>
              This will wipe all company information. The action cannot be undone.
            </p>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={() => setIsConfirmDeleteOpen(false)} style={{ flex: 1, padding: '12px', border: `1px solid ${D.border}`, backgroundColor: 'transparent', color: D.muted, borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody }}>Cancel</button>
              <button onClick={executeDelete} style={{ flex: 1, padding: '12px', border: 'none', backgroundColor: D.red, color: 'white', borderRadius: D.radius, cursor: 'pointer', fontWeight: 700, fontFamily: D.fontBody }}>Yes, Remove</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default EmployerProfile;
