import React, { useState, useEffect, useRef } from 'react';

const getTheme = (light) => light ? {
  black: '#F7F4ED', black2: '#FFFFFF', black3: '#EFF0E8',
  border: '#DEDAD0', gold: '#A67C1E', goldLight: 'rgba(166,124,30,0.1)',
  white: '#1A1714', muted: '#6E6659', muted2: '#ABA498',
  fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
  radius: '16px', radiusLg: '24px',
} : {
  black: '#0C0C0C', black2: '#141414', black3: '#1C1C1C',
  border: '#303030', gold: '#C9A84C', goldLight: 'rgba(201,168,76,0.1)',
  white: '#F9F6EE', muted: '#888070', muted2: '#5A554A',
  fontBody: "'Plus Jakarta Sans', system-ui, sans-serif",
  radius: '16px', radiusLg: '24px',
};

// --- DYNAMIC DUMMY DATA BASED ON ROLE ---
// Using hand-picked, professional headshots for a realistic "LinkedIn" feel
const getDynamicChats = (role) => {
  if (role === 'Employer') {
    return [
      {
        id: 'chat-emp-1',
        user: { name: 'Omar Tarek', role: 'Student', avatar: 'https://randomuser.me/api/portraits/men/22.jpg', isOnline: true },
        unread: 1,
        messages: [
          { id: 1, text: 'Hello! Thank you for taking the time to interview me yesterday.', sender: 'them', time: '9:00 AM' },
          { id: 2, text: 'I am really excited about the Software Engineering Intern position.', sender: 'them', time: '9:01 AM' },
        ]
      },
      {
        id: 'chat-emp-2',
        user: { name: 'Maya Elnaggar', role: 'Student', avatar: 'https://randomuser.me/api/portraits/women/17.jpg', isOnline: false },
        unread: 0,
        messages: [
          { id: 1, text: 'Hi! I submitted my application for the IoT role.', sender: 'them', time: 'Yesterday' },
          { id: 2, text: 'Hi Maya, we received it! We are currently reviewing your Smart Health Monitor project.', sender: 'me', time: 'Yesterday' },
        ]
      },
      {
        id: 'chat-emp-3',
        user: { name: 'GUC Admin', role: 'Administrator', avatar: 'https://randomuser.me/api/portraits/men/82.jpg', isOnline: true },
        unread: 0,
        messages: [
          { id: 1, text: 'Your employer account has been officially verified by the university.', sender: 'them', time: 'Monday' },
          { id: 2, text: 'Excellent, thank you. I will start posting internships today.', sender: 'me', time: 'Monday' },
        ]
      },
      

    ];
  }

  if (role === 'Course Instructor') {
    return [
      {
        id: 'chat-inst-1',
        user: { name: 'Youssef Ahmed', role: 'Student', avatar: 'https://randomuser.me/api/portraits/men/55.jpg', isOnline: true },
        unread: 2,
        messages: [
          { id: 1, text: 'Doctor, can we get a slight extension on the AI Traffic project milestone?', sender: 'them', time: '10:00 AM' },
          { id: 2, text: 'We are having some issues with the OpenCV integration.', sender: 'them', time: '10:05 AM' },
        ]
      },
      {
        id: 'chat-inst-2',
        user: { name: 'Dr. Milena', role: 'Course Instructor', avatar: 'https://randomuser.me/api/portraits/women/32.jpg', isOnline: false },
        unread: 0,
        messages: [
          { id: 1, text: 'Are we still meeting to discuss the grading rubric for CSEN603?', sender: 'them', time: 'Yesterday' },
          { id: 2, text: 'Yes! Let\'s meet in my office at 2 PM.', sender: 'me', time: 'Yesterday' },
        ]
      },
      {
        id: 'chat-inst-3',
        user: { name: 'Salma Youssef', role: 'Student', avatar: 'https://randomuser.me/api/portraits/women/24.jpg', isOnline: true },
        unread: 0,
        messages: [
          { id: 1, text: 'Here is the GitHub link for the Crypto Dashboard project as requested.', sender: 'them', time: 'Tuesday' },
          { id: 2, text: 'Received. I will review it by the end of the week.', sender: 'me', time: 'Tuesday' },
        ]
      }
    ];
  }

  // Default to Student View
  return [
    {
      id: 'chat-stu-1',
      user: { name: 'Dr. James Smith', role: 'Course Instructor', avatar: 'https://randomuser.me/api/portraits/men/43.jpg', isOnline: true },
      unread: 2,
      messages: [
        { id: 1, text: 'Hello! Have you reviewed the latest draft for the AI Traffic project?', sender: 'them', time: '10:00 AM' },
        { id: 2, text: 'Yes, I just pushed the updates to GitHub.', sender: 'me', time: '10:05 AM' },
        { id: 3, text: 'Excellent. Let me know when the demo video is ready.', sender: 'them', time: '10:12 AM' },
        { id: 4, text: 'Will do, doctor!', sender: 'me', time: '10:15 AM' },
        { id: 5, text: 'Also, please make sure the references are in IEEE format.', sender: 'them', time: '11:30 AM' },
        { id: 6, text: 'I left a comment on task #3 regarding this.', sender: 'them', time: '11:31 AM' },
      ]
    },
    {
      id: 'chat-stu-2',
      user: { name: 'TechCorp HR', role: 'Employer', avatar: 'https://randomuser.me/api/portraits/women/12.jpg', isOnline: false },
      unread: 0,
      messages: [
        { id: 1, text: 'Hi there! We saw your portfolio and were very impressed by your Smart Health Monitor project.', sender: 'them', time: 'Yesterday' },
        { id: 2, text: 'Thank you so much! I am very interested in the Software Engineering Intern role.', sender: 'me', time: 'Yesterday' },
        { id: 3, text: 'Great. Are you available for a quick technical screening call this Thursday?', sender: 'them', time: 'Yesterday' },
      ]
    },
    {
      id: 'chat-stu-3',
      user: { name: 'Maya Elnaggar', role: 'Student', avatar: 'https://randomuser.me/api/portraits/women/17.jpg', isOnline: true },
      unread: 0,
      messages: [
        { id: 1, text: 'Hey, are we still meeting in the library at 4?', sender: 'them', time: 'Tuesday' },
        { id: 2, text: 'Yes! I booked room B.', sender: 'me', time: 'Tuesday' },
        { id: 3, text: 'Perfect, see you then.', sender: 'them', time: 'Tuesday' },
      ]
    },
    {
  id: 'chat-stu-4',
  user: { 
    name: 'Dean Winchester', 
    role: 'Student', 
    avatar: '/images/dean2.jpg',
    isOnline: true 
  },
  unread: 1,
  messages: [
    { 
      id: 1, 
      text: 'Hey, are you always this good at designing interfaces or am I just distracted by you?', 
      sender: 'them', 
      time: '2:14 PM' 
    },
    { 
      id: 2, 
      text: 'I opened the project to review the dashboard and somehow ended up staring at your profile instead.', 
      sender: 'them', 
      time: '2:15 PM' 
    },
    { 
      id: 3, 
      text: 'Also… if you survive this semester, I think I owe you coffee.', 
      sender: 'them', 
      time: '2:16 PM' 
    },
  ]
},
{
  id: 'chat-stu-5',
  user: { 
    name: 'Tamer hos hos', 
    role: 'Student', 
    avatar: '/images/tamer0.jpg',
    isOnline: true 
  },
  unread: 1,
  messages: [
    { 
      id: 1, 
      text: 'mesh hateb3atili sowarek?', 
      sender: 'them', 
      time: '2:14 PM' 
    },
    { 
      id: 2, 
      text: 'mesh betrod 3alaya leh ya gameel', 
      sender: 'them', 
      time: '2:15 PM' 
    },
    { 
      id: 3, 
      text: '...', 
      sender: 'them', 
      time: '2:16 PM' 
    },
  ]
},
{
  id: 'chat-stu-6',
  user: { 
    name: 'Hesham <33', 
    role: 'Student', 
    avatar: '/images/image.png',
    isOnline: true 
  },
  unread: 1,
  messages: [
    { 
      id: 1, 
      text: 'ana nazel el sho8l dlwa2ti, mosalsal el le3ba fl taree2', 
      sender: 'them', 
      time: '2:14 PM' 
    },
    { 
      id: 2, 
      text: 'wa7ashtini ya 7lwa', 
      sender: 'them', 
      time: '2:15 PM' 
    },
    { 
      id: 3, 
      text: 'hatigi el tasweer 3ala emta', 
      sender: 'them', 
      time: '2:16 PM' 
    },
  ]
},
  ];
};

function Messages({ user, lightMode = false }) {
  const D = getTheme(lightMode);
  
  // Initialize chats based on the logged in user's role
  const [chats, setChats] = useState(() => getDynamicChats(user?.role || 'Student'));
  const [activeChatId, setActiveChatId] = useState(chats[0]?.id);
  const [searchTerm, setSearchTerm] = useState('');
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef(null);

  const activeChat = chats.find(c => c.id === activeChatId);
  const filteredChats = chats.filter(c => c.user.name.toLowerCase().includes(searchTerm.toLowerCase()));

  // Auto-scroll to bottom of chat when it opens or a new message is sent
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [activeChatId, chats]);

  // Mark chat as read when clicked
  const handleSelectChat = (id) => {
    setActiveChatId(id);
    setChats(chats.map(c => c.id === id ? { ...c, unread: 0 } : c));
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    const newMsgObj = {
      id: Date.now(),
      text: newMessage,
      sender: 'me',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChats(chats.map(c => {
      if (c.id === activeChatId) {
        return { ...c, messages: [...c.messages, newMsgObj] };
      }
      return c;
    }));
    
    setNewMessage('');
  };

  return (
    <div style={{ backgroundColor: D.black, minHeight: '100vh', fontFamily: D.fontBody, display: 'flex', justifyContent: 'center', padding: '30px 20px' }}>
      
      {/* Main Messaging Container (Split Pane) */}
      <div style={{ 
        display: 'flex', 
        width: '100%', 
        maxWidth: '1200px', 
        height: 'calc(100vh - 100px)', 
        backgroundColor: D.black2, 
        borderRadius: D.radiusLg, 
        border: `1px solid ${D.border}`,
        overflow: 'hidden',
        boxShadow: lightMode ? '0 10px 40px rgba(0,0,0,0.05)' : '0 10px 40px rgba(0,0,0,0.2)'
      }}>

        {/* LEFT PANE: Chat List */}
        <div style={{ width: '340px', borderRight: `1px solid ${D.border}`, display: 'flex', flexDirection: 'column', backgroundColor: D.black2 }}>
          
          {/* Header & Search */}
          <div style={{ padding: '20px', borderBottom: `1px solid ${D.border}` }}>
            <h2 style={{ margin: '0 0 16px 0', color: D.white, fontSize: '1.4rem', fontWeight: 700 }}>Messaging</h2>
            <div style={{ position: 'relative' }}>
              <svg style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: D.muted }} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input 
                type="text" 
                placeholder="Search messages..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ 
                  width: '100%', padding: '10px 10px 10px 36px', borderRadius: D.radius, 
                  border: `1px solid ${D.border}`, backgroundColor: D.black3, color: D.white, 
                  fontFamily: D.fontBody, outline: 'none', boxSizing: 'border-box' 
                }} 
              />
            </div>
          </div>

          {/* Chat List */}
          <div style={{ flex: 1, overflowY: 'auto' }}>
            {filteredChats.map(chat => {
              const lastMessage = chat.messages[chat.messages.length - 1];
              const isActive = activeChatId === chat.id;

              return (
                <div 
                  key={chat.id}
                  onClick={() => handleSelectChat(chat.id)}
                  style={{ 
                    padding: '16px 20px', 
                    display: 'flex', 
                    gap: '12px', 
                    cursor: 'pointer',
                    backgroundColor: isActive ? D.black3 : 'transparent',
                    borderLeft: isActive ? `4px solid ${D.gold}` : '4px solid transparent',
                    borderBottom: `1px solid ${D.border}`,
                    transition: 'background-color 0.2s'
                  }}
                  onMouseEnter={(e) => { if (!isActive) e.currentTarget.style.backgroundColor = D.black3; }}
                  onMouseLeave={(e) => { if (!isActive) e.currentTarget.style.backgroundColor = 'transparent'; }}
                >
                  {/* Avatar */}
                  <div style={{ position: 'relative' }}>
                    <img src={chat.user.avatar} alt={chat.user.name} style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover' }} />
                    {chat.user.isOnline && (
                      <div style={{ position: 'absolute', bottom: '2px', right: '2px', width: '12px', height: '12px', backgroundColor: '#4CAF76', borderRadius: '50%', border: `2px solid ${D.black2}` }}></div>
                    )}
                  </div>
                  
                  {/* Chat Preview */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '4px' }}>
                      <span style={{ color: D.white, fontWeight: chat.unread > 0 ? 700 : 600, fontSize: '0.95rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {chat.user.name}
                      </span>
                      <span style={{ color: chat.unread > 0 ? D.gold : D.muted2, fontSize: '0.75rem', flexShrink: 0 }}>
                        {lastMessage.time}
                      </span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ color: chat.unread > 0 ? D.white : D.muted, fontSize: '0.85rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontWeight: chat.unread > 0 ? 600 : 400 }}>
                        {lastMessage.sender === 'me' ? 'You: ' : ''}{lastMessage.text}
                      </span>
                      {chat.unread > 0 && (
                        <span style={{ backgroundColor: D.gold, color: '#000', fontSize: '0.7rem', fontWeight: 700, padding: '2px 6px', borderRadius: '10px', marginLeft: '8px' }}>
                          {chat.unread}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT PANE: Active Chat */}
        {activeChat ? (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: D.black }}>
            
            {/* Active Chat Header */}
            <div style={{ padding: '20px', borderBottom: `1px solid ${D.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: D.black2 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <img src={activeChat.user.avatar} alt={activeChat.user.name} style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }} />
                <div>
                  <h3 style={{ margin: 0, color: D.white, fontSize: '1.1rem', fontWeight: 700 }}>{activeChat.user.name}</h3>
                  <span style={{ color: D.muted, fontSize: '0.8rem' }}>{activeChat.user.role}</span>
                </div>
              </div>
              <button style={{ background: 'none', border: 'none', color: D.muted, cursor: 'pointer' }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /><circle cx="5" cy="12" r="1" /></svg>
              </button>
            </div>

            {/* Chat History */}
            <div style={{ flex: 1, padding: '20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ textAlign: 'center', margin: '10px 0' }}>
                <span style={{ backgroundColor: D.black3, color: D.muted2, fontSize: '0.75rem', padding: '4px 12px', borderRadius: '12px' }}>This is the start of your conversation</span>
              </div>

              {activeChat.messages.map((msg, index) => {
                const isMe = msg.sender === 'me';
                const showAvatar = !isMe && (index === 0 || activeChat.messages[index - 1].sender === 'me');

                return (
                  <div key={msg.id} style={{ display: 'flex', flexDirection: isMe ? 'row-reverse' : 'row', gap: '8px', alignItems: 'flex-end' }}>
                    
                    {!isMe ? (
                      <div style={{ width: '32px' }}>
                        {showAvatar && <img src={activeChat.user.avatar} alt="avatar" style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }} />}
                      </div>
                    ) : null}

                    <div style={{ 
                      maxWidth: '65%', 
                      padding: '12px 16px', 
                      borderRadius: D.radius, 
                      backgroundColor: isMe ? D.gold : D.black3, 
                      color: isMe ? '#000' : D.white,
                      borderBottomRightRadius: isMe ? '4px' : D.radius,
                      borderBottomLeftRadius: !isMe ? '4px' : D.radius,
                    }}>
                      <p style={{ margin: 0, fontSize: '0.9rem', lineHeight: 1.5, fontWeight: isMe ? 500 : 400 }}>{msg.text}</p>
                      <div style={{ textAlign: isMe ? 'right' : 'left', fontSize: '0.7rem', color: isMe ? 'rgba(0,0,0,0.5)' : D.muted2, marginTop: '4px' }}>
                        {msg.time}
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Chat Input */}
            <div style={{ padding: '20px', borderTop: `1px solid ${D.border}`, backgroundColor: D.black2 }}>
              <form onSubmit={handleSendMessage} style={{ display: 'flex', gap: '12px' }}>
                <input 
                  type="text" 
                  placeholder="Write a message..." 
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  style={{ 
                    flex: 1, padding: '14px 20px', borderRadius: '24px', 
                    border: `1px solid ${D.border}`, backgroundColor: D.black3, color: D.white, 
                    fontFamily: D.fontBody, fontSize: '0.95rem', outline: 'none' 
                  }} 
                />
                <button 
                  type="submit" 
                  disabled={!newMessage.trim()}
                  style={{ 
                    padding: '0 24px', borderRadius: '24px', border: 'none', 
                    backgroundColor: newMessage.trim() ? D.gold : D.black3, 
                    color: newMessage.trim() ? '#000' : D.muted2, 
                    fontWeight: 700, fontFamily: D.fontBody, cursor: newMessage.trim() ? 'pointer' : 'not-allowed',
                    transition: 'all 0.2s'
                  }}
                >
                  Send
                </button>
              </form>
            </div>

          </div>
        ) : (
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: D.muted, flexDirection: 'column' }}>
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" style={{ marginBottom: '16px', opacity: 0.5 }}>
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
            </svg>
            <p>Select a conversation to start messaging</p>
          </div>
        )}

      </div>
    </div>
  );
}

export default Messages;