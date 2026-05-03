import React, { useState } from 'react';

function Messaging({ user, onBack }) {
  const accentColor = '#6366F1';

  // Dummy data mirroring the screenshot provided
  const dummyConversations = [
    {
      id: 1,
      name: 'Nations of Sky',
      type: 'Sponsored',
      preview: 'Own your building at SkyRidge...',
      date: 'May 3',
      avatar: '🏢',
      messages: [
        { sender: 'them', text: 'Own your building at SkyRidge Executives... Your next business chapter starts in a fully integrated 96,000 BUA destination where ambition meets opportunity. DELIVERY IN 2026.', time: 'May 3, 10:00 AM' }
      ]
    },
    {
      id: 2,
      name: 'Amr Wassem',
      type: 'Connection',
      preview: 'Amr sent a post',
      date: 'May 2',
      avatar: '👨‍💼',
      messages: [
        { sender: 'them', text: 'Check out this recent post regarding the new software engineering trends.', time: 'May 2, 2:15 PM' }
      ]
    },
    {
      id: 3,
      name: 'Maya ElNaggar',
      type: 'Connection',
      preview: 'Maya sent a post',
      date: 'Apr 7',
      avatar: '👩‍💻',
      messages: [
        { sender: 'them', text: 'Have you seen the new phase requirements?', time: 'Apr 7, 9:00 AM' },
        { sender: 'me', text: 'Yes, just reviewing them now.', time: 'Apr 7, 9:30 AM' }
      ]
    }
  ];

  const [activeChatId, setActiveChatId] = useState(1);
  const [inputText, setInputText] = useState('');
  
  const activeChat = dummyConversations.find(c => c.id === activeChatId);

  return (
    <div style={{ padding: '20px', display: 'flex', justifyContent: 'center', fontFamily: "'Space Grotesk', sans-serif", height: '85vh' }}>
      <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', width: '100%', maxWidth: '1200px', display: 'flex', flexDirection: 'column', boxShadow: '0 4px 24px rgba(0,0,0,0.06)', border: '1px solid #eaeaea', overflow: 'hidden' }}>
        
        {/* Header */}
        <div style={{ padding: '15px 20px', borderBottom: '1px solid #eaeaea', display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#fff' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            <button onClick={onBack} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#666', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.95em' }}>
              ← Back
            </button>
            <h2 style={{ margin: 0, fontSize: '1.4em', color: '#111' }}>Messaging</h2>
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
             <span style={{ fontSize: '1.2em', cursor: 'pointer', color: '#666' }}>•••</span>
             <span style={{ fontSize: '1.2em', cursor: 'pointer', color: '#666' }}>📝</span>
          </div>
        </div>

        {/* 2-Column Layout */}
        <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
          
          {/* Left Column: Chat List */}
          <div style={{ width: '350px', borderRight: '1px solid #eaeaea', display: 'flex', flexDirection: 'column', backgroundColor: '#fff' }}>
            {/* Search and Filters */}
            <div style={{ padding: '15px', borderBottom: '1px solid #eaeaea' }}>
              <input type="text" placeholder="Search messages" style={{ width: '100%', padding: '10px 15px', borderRadius: '8px', border: '1px solid #ddd', backgroundColor: '#f9fafb', marginBottom: '10px', boxSizing: 'border-box' }} />
              <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '5px' }}>
                <span style={{ padding: '5px 12px', backgroundColor: '#059669', color: 'white', borderRadius: '15px', fontSize: '0.8em', fontWeight: 'bold', cursor: 'pointer' }}>Focused</span>
                <span style={{ padding: '5px 12px', backgroundColor: '#f1f5f9', color: '#475569', border: '1px solid #e2e8f0', borderRadius: '15px', fontSize: '0.8em', fontWeight: 'bold', cursor: 'pointer' }}>Unread</span>
              </div>
            </div>

            {/* List */}
            <div style={{ flex: 1, overflowY: 'auto' }}>
              {dummyConversations.map(chat => (
                <div 
                  key={chat.id} 
                  onClick={() => setActiveChatId(chat.id)}
                  style={{ padding: '15px', display: 'flex', gap: '12px', cursor: 'pointer', borderBottom: '1px solid #eaeaea', borderLeft: activeChatId === chat.id ? `4px solid #059669` : '4px solid transparent', backgroundColor: activeChatId === chat.id ? '#f8fafc' : '#fff', transition: '0.2s' }}
                >
                  <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5em', flexShrink: 0 }}>
                    {chat.avatar}
                  </div>
                  <div style={{ flex: 1, overflow: 'hidden' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                      <h4 style={{ margin: '0 0 2px 0', fontSize: '0.95em', color: '#111', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{chat.name}</h4>
                      <span style={{ fontSize: '0.75em', color: '#64748b' }}>{chat.date}</span>
                    </div>
                    {chat.type && <p style={{ margin: '0 0 2px 0', fontSize: '0.75em', color: '#64748b' }}>{chat.type}</p>}
                    <p style={{ margin: 0, fontSize: '0.85em', color: '#475569', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{chat.preview}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Active Chat */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: '#f9fafb' }}>
            {/* Chat Header */}
            <div style={{ padding: '15px 20px', borderBottom: '1px solid #eaeaea', backgroundColor: '#fff', display: 'flex', justifyContent: 'space-between' }}>
               <div>
                  <h3 style={{ margin: '0 0 4px 0', fontSize: '1.1em', color: '#111' }}>{activeChat.name}</h3>
                  <span style={{ fontSize: '0.85em', color: '#64748b' }}>{activeChat.type}</span>
               </div>
               <span style={{ fontSize: '1.2em', cursor: 'pointer', color: '#666' }}>•••</span>
            </div>

            {/* Chat Messages */}
            <div style={{ flex: 1, padding: '20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '15px' }}>
              {activeChat.messages.map((msg, idx) => (
                <div key={idx} style={{ alignSelf: msg.sender === 'me' ? 'flex-end' : 'flex-start', maxWidth: '70%' }}>
                  <div style={{ backgroundColor: msg.sender === 'me' ? accentColor : '#ffffff', color: msg.sender === 'me' ? '#fff' : '#333', padding: '12px 16px', borderRadius: msg.sender === 'me' ? '16px 16px 4px 16px' : '16px 16px 16px 4px', border: msg.sender === 'me' ? 'none' : '1px solid #eaeaea', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', fontSize: '0.95em', lineHeight: '1.5' }}>
                    {msg.text}
                  </div>
                  <div style={{ fontSize: '0.7em', color: '#94a3b8', marginTop: '6px', textAlign: msg.sender === 'me' ? 'right' : 'left' }}>
                    {msg.time}
                  </div>
                </div>
              ))}
            </div>

            {/* Input Box */}
            <div style={{ padding: '20px', borderTop: '1px solid #eaeaea', backgroundColor: '#fff' }}>
              <div style={{ display: 'flex', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '10px' }}>
                <input 
                  type="text" 
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Write a message..." 
                  style={{ flex: 1, border: 'none', background: 'transparent', outline: 'none', padding: '5px 10px', fontSize: '0.95em', fontFamily: "'Space Grotesk', sans-serif" }} 
                />
                <button style={{ backgroundColor: accentColor, color: 'white', border: 'none', borderRadius: '8px', padding: '8px 20px', fontWeight: 'bold', cursor: 'pointer', fontFamily: "'Space Grotesk', sans-serif" }}>Send</button>
              </div>
              <div style={{ display: 'flex', gap: '15px', marginTop: '12px', color: '#64748b', fontSize: '1.1em', paddingLeft: '10px' }}>
                 <span style={{ cursor: 'pointer' }}>📎</span>
                 <span style={{ cursor: 'pointer' }}>🖼️</span>
                 <span style={{ cursor: 'pointer' }}>😊</span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

export default Messaging;