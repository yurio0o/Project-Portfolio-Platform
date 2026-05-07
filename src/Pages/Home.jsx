import React, { useState } from 'react';
import { seedTestData } from '../utils/seedTestData';

function Home({ setCurrentView }) {
  const [seeded, setSeeded] = useState(false);

  const handleSeed = () => {
    seedTestData();
    setSeeded(true);
    setTimeout(() => setSeeded(false), 3000);
  };

  const featuredProjects = [
    {
      id: 1, title: 'AI Traffic Optimizer', author: 'Youssef Ahmed', faculty: 'MET',
      desc: 'A machine learning model that optimizes traffic light timings based on real-time camera feeds.',
      tags: ['Machine Learning', 'Python', 'Computer Vision']
    },
    {
      id: 2, title: 'Smart Health Monitor', author: 'Maya Elnaggar', faculty: 'IET',
      desc: 'A wearable IoT device that tracks vital signs and alerts emergency services.',
      tags: ['IoT', 'Embedded Systems', 'C++']
    },
    {
      id: 3, title: 'Eco-Friendly Smart City', author: 'Omar Tareq', faculty: 'Engineering',
      desc: 'A simulation dashboard for managing renewable energy grids across an urban environment.',
      tags: ['React', 'Data Visualization']
    }
  ];

  const D = {
    black: '#0C0C0C', black2: '#141414', black3: '#1C1C1C',
    border: '#303030', gold: '#C9A84C',
    goldDim: 'rgba(201,168,76,0.15)', goldDim2: 'rgba(201,168,76,0.08)',
    white: '#F9F6EE', white2: '#EDE9DF', muted: '#888070', muted2: '#5A554A',
    green: '#4CAF76',
    fontDisplay: "'Lora', Georgia, serif",
    fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
    radius: '22px', radiusLg: '28px',
  };

  return (
    <div style={{ fontFamily: D.fontBody, color: D.white }}>

      {/* ── HERO ── */}
      <div style={{ textAlign: 'center', padding: '80px 20px 60px', borderBottom: `1px solid ${D.border}`, position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 60% 50% at 50% 0%, rgba(201,168,76,0.07) 0%, transparent 70%)', pointerEvents: 'none' }} />

        {/* Eyebrow badge */}
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', marginBottom: '24px', padding: '7px 18px', background: D.goldDim, border: '1px solid rgba(201,168,76,0.2)', borderRadius: '30px', fontSize: '0.78rem', fontWeight: 600, color: D.gold }}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></svg>
          GUC Portfolio Platform
        </div>

        <h1 style={{ fontFamily: D.fontDisplay, fontSize: 'clamp(2rem, 4vw, 3.4rem)', fontWeight: 700, lineHeight: 1.15, margin: '0 0 18px', color: D.white }}>
          Discover GUC's<br />
          <em style={{ color: D.gold, fontStyle: 'italic' }}>Top Talent</em>
        </h1>

        <p style={{ color: D.muted, fontSize: '1rem', maxWidth: '540px', margin: '0 auto 36px', lineHeight: 1.65 }}>
          A curated gallery of Bachelor Projects, lab assignments, and outstanding student work from the German University in Cairo.
        </p>

        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button
            onClick={() => setCurrentView('projects')}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '11px 26px', borderRadius: D.radius, background: D.gold, color: D.black, border: 'none', fontFamily: D.fontBody, fontSize: '0.88rem', fontWeight: 600, cursor: 'pointer', transition: 'all 0.25s ease' }}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
            Explore Projects
          </button>
          <button
            onClick={() => setCurrentView('register')}
            style={{ padding: '11px 26px', borderRadius: D.radius, background: 'transparent', color: D.white, border: `1px solid ${D.border}`, fontFamily: D.fontBody, fontSize: '0.88rem', fontWeight: 600, cursor: 'pointer', transition: 'all 0.25s ease' }}
          >
            Join the Platform
          </button>
        </div>
      </div>

      {/* ── FEATURED PROJECTS ── */}
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 32px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '22px' }}>
          <div>
            <div style={{ width: '44px', height: '2px', backgroundColor: D.gold, marginBottom: '10px' }} />
            <h2 style={{ fontFamily: D.fontDisplay, fontSize: 'clamp(1.4rem, 2.5vw, 2rem)', fontWeight: 600, color: D.white, margin: '0 0 4px', lineHeight: 1.15 }}>Featured Projects</h2>
            <p style={{ color: D.muted, fontSize: '0.88rem', margin: 0 }}>Top-rated Bachelor Projects this semester</p>
          </div>
          <button
            onClick={() => setCurrentView('projects')}
            style={{ background: 'transparent', border: 'none', color: D.muted, fontSize: '0.85rem', fontWeight: 500, cursor: 'pointer', fontFamily: D.fontBody }}
          >
            View all →
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: '18px' }}>
          {featuredProjects.map(project => (
            <div
              key={project.id}
              onClick={() => setCurrentView('projects')}
              style={{ background: D.black2, border: `1px solid ${D.border}`, borderRadius: D.radiusLg, padding: '24px', cursor: 'pointer', transition: 'all 0.3s ease', boxShadow: '0 2px 12px rgba(0,0,0,0.18)' }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(201,168,76,0.35)'; e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 12px 36px rgba(0,0,0,0.3)'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = D.border; e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 2px 12px rgba(0,0,0,0.18)'; }}
            >
              <span style={{ fontSize: '0.72rem', fontWeight: 700, color: D.gold, letterSpacing: '0.04em', textTransform: 'uppercase', marginBottom: '8px', display: 'block' }}>
                Bachelor Project · {project.faculty}
              </span>
              <h3 style={{ fontFamily: D.fontDisplay, fontSize: '1.15rem', fontWeight: 600, color: D.white, margin: '0 0 8px', lineHeight: 1.3 }}>{project.title}</h3>
              <p style={{ color: D.muted, fontSize: '0.85rem', margin: '0 0 14px', lineHeight: 1.5 }}>{project.desc}</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {project.tags.map(tag => (
                  <span key={tag} style={{ padding: '3px 10px', borderRadius: '8px', fontSize: '0.72rem', background: D.black3, color: D.muted, border: `1px solid ${D.border}` }}>{tag}</span>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* ── CTA BANNER ── */}
        <div style={{ marginTop: '48px', textAlign: 'center', padding: '44px', background: D.black2, border: `1px solid ${D.border}`, borderRadius: D.radiusLg, position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 50% 80% at 50% 100%, rgba(201,168,76,0.05) 0%, transparent 70%)', pointerEvents: 'none' }} />
          <div style={{ width: '44px', height: '2px', backgroundColor: D.gold, margin: '0 auto 16px' }} />
          <h2 style={{ fontFamily: D.fontDisplay, fontSize: 'clamp(1.4rem, 2.5vw, 2rem)', fontWeight: 600, color: D.white, margin: '0 0 10px', lineHeight: 1.15 }}>Ready to showcase your work?</h2>
          <p style={{ color: D.muted, marginBottom: '24px', fontSize: '0.9rem' }}>Students, instructors, and employers all have a place here.</p>
          <button
            onClick={() => setCurrentView('register')}
            style={{ padding: '11px 26px', borderRadius: D.radius, background: D.gold, color: D.black, border: 'none', fontFamily: D.fontBody, fontSize: '0.88rem', fontWeight: 600, cursor: 'pointer' }}
          >
            Create Your Account
          </button>
        </div>

        {/* ── DEV SEED PANEL ── */}
        <div style={{ marginTop: '40px', padding: '20px 24px', background: D.black2, border: `1px dashed ${D.border}`, borderRadius: D.radius, textAlign: 'center' }}>
          <p style={{ margin: '0 0 4px', color: D.muted, fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Testing / Dev</p>
          <p style={{ margin: '0 0 14px', color: D.muted2, fontSize: '0.85rem' }}>
            Seed localStorage with three ready-to-use test accounts (safe to re-run — only replaces seed users).
          </p>
          <button
            onClick={handleSeed}
            style={{ padding: '9px 22px', background: seeded ? D.green : D.gold, color: D.black, border: 'none', borderRadius: D.radius, cursor: 'pointer', fontWeight: 600, fontFamily: D.fontBody, fontSize: '0.85rem', transition: 'background 0.3s' }}
          >
            {seeded ? '✓ Test Data Loaded!' : 'Load Test Data'}
          </button>
          {seeded && (
            <div style={{ marginTop: '14px', display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
              {[
                { label: 'Student (Creator)',      email: 'omar@student.guc.edu.eg',  role: 'Student' },
                { label: 'Student (Collaborator)', email: 'maya@student.guc.edu.eg',  role: 'Student' },
                { label: 'Course Instructor',      email: 'dr.ahmed@guc.edu.eg',      role: 'Instructor' },
              ].map(u => (
                <div key={u.email} style={{ padding: '10px 16px', background: D.black3, borderRadius: '14px', border: `1px solid ${D.border}`, textAlign: 'left', minWidth: '220px' }}>
                  <div style={{ fontWeight: 600, color: D.white, fontSize: '0.85rem' }}>{u.label}</div>
                  <div style={{ color: D.muted, fontSize: '0.82rem', fontFamily: 'monospace', marginTop: '2px' }}>{u.email}</div>
                  <div style={{ color: D.muted2, fontSize: '0.78rem', marginTop: '2px' }}>Password: <span style={{ fontFamily: 'monospace', color: D.white2 }}>Test1234</span></div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Home;
