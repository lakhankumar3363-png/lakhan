import React, { useState, useEffect } from 'react';

export default function App() {
  // Authentication State
  const [authToken, setAuthToken] = useState(localStorage.getItem('token') || null);
  const [currentUser, setCurrentUser] = useState(localStorage.getItem('username') || null);
  
  // Auth Form State
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [authUsername, setAuthUsername] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  
  // Application State
  const [activeTab, setActiveTab] = useState('quiz');
  const [quizTopic, setQuizTopic] = useState('');
  const [quizData, setQuizData] = useState(null);
  const [chatInput, setChatInput] = useState('');
  const [chatHistory, setChatHistory] = useState([]);
  const [notesTopic, setNotesTopic] = useState('');
  const [generatedNotes, setGeneratedNotes] = useState('');

  // --- AUTHENTICATION HANDLERS ---
  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    const endpoint = isLoginMode ? '/api/login' : '/api/signup';
    
    try {
      const res = await fetch(`http://localhost:5000${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: authUsername, password: authPassword })
      });
      const data = await res.json();
      
      if (!res.ok) {
        alert(data.error);
        return;
      }

      if (isLoginMode) {
        // Save the session in the browser so they stay logged in
        localStorage.setItem('token', data.token);
        localStorage.setItem('username', data.username);
        setAuthToken(data.token);
        setCurrentUser(data.username);
      } else {
        alert('Account created! Please log in.');
        setIsLoginMode(true);
      }
    } catch (error) {
      alert('Cannot connect to server. Is the backend running?');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    setAuthToken(null);
    setCurrentUser(null);
  };

  // --- API HANDLERS ---
  const handleGenerateQuiz = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: quizTopic })
      });
      setQuizData(await res.json());
    } catch { alert("Backend error!"); }
  };

  const handleSendMessage = async () => {
    if (!chatInput.trim()) return;
    const userMessage = { role: 'user', content: chatInput };
    setChatHistory(prev => [...prev, userMessage]);
    setChatInput('');
    try {
      const res = await fetch('http://localhost:5000/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: chatInput, history: chatHistory })
      });
      const data = await res.json();
      setChatHistory(prev => [...prev, { role: 'assistant', content: data.reply }]);
    } catch { alert("Error talking to AI Zero"); }
  };

  const handleGenerateNotes = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: notesTopic })
      });
      const data = await res.json();
      setGeneratedNotes(data.notes);
    } catch { alert("Error generating notes"); }
  };

  // ==========================================
  // VIEW: AUTHENTICATION SCREEN (NOT LOGGED IN)
  // ==========================================
  if (!authToken) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#f3f4f6' }}>
        <div style={{ background: 'white', padding: '40px', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)', width: '100%', maxWidth: '400px' }}>
          <h2 style={{ textAlign: 'center', marginBottom: '10px' }}>
            {isLoginMode ? 'Welcome Back' : 'Create Account'}
          </h2>https://backend-fto
          <p style={{ textAlign: 'center', color: '#666', marginBottom: '20px' }}>
            Log in to access your AI JEE Prep Tools
          </p>
          
          <form onSubmit={handleAuthSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <input 
              type="text" 
              placeholder="Username" 
              required
              value={authUsername} 
              onChange={e => setAuthUsername(e.target.value)} 
              style={{ padding: '12px', borderRadius: '6px', border: '1px solid #ccc' }}
            />
            <input 
              type="password" 
              placeholder="Password" 
              required
              value={authPassword} 
              onChange={e => setAuthPassword(e.target.value)} 
              style={{ padding: '12px', borderRadius: '6px', border: '1px solid #ccc' }}
            />
            <button type="submit" style={{ padding: '12px', backgroundColor: '#2563eb', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>
              {isLoginMode ? 'Log In to Dashboard' : 'Sign Up Now'}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '14px' }}>
            {isLoginMode ? "Don't have an account? " : "Already have an account? "}
            <span 
              onClick={() => setIsLoginMode(!isLoginMode)} 
              style={{ color: '#2563eb', cursor: 'pointer', fontWeight: 'bold' }}
            >
              {isLoginMode ? "Sign Up" : "Log In"}
            </span>
          </p>
        </div>
      </div>
    );
  }

  // ==========================================
  // VIEW: MAIN APPLICATION (LOGGED IN)
  // ==========================================
  return (
    <div style={{ fontFamily: 'sans-serif', padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      
      {/* Top Welcome Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', padding: '10px 20px', background: '#1e293b', color: 'white', borderRadius: '8px' }}>
        <span>Logged in as: <strong>{currentUser}</strong></span>
        <button onClick={handleLogout} style={{ background: '#ef4444', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer' }}>
          Log Out
        </button>
      </div>

      {/* Navigation Header */}
      <nav style={{ display: 'flex', gap: '10px', marginBottom: '30px', borderBottom: '2px solid #ccc', paddingBottom: '10px', flexWrap: 'wrap' }}>
        <button onClick={() => setActiveTab('quiz')}>🎯 Practice Quiz</button>
        <button onClick={() => setActiveTab('chat')}>🤖 AI Zero Chat</button>
        <button onClick={() => setActiveTab('notes')}>📝 Note Maker</button>
        <button onClick={() => setActiveTab('about')}>ℹ️ About Us</button>
      </nav>

      {/* VIEW 1: QUIZ */}
      {activeTab === 'quiz' && (
        <div>
          <h2>JEE Practice Quiz</h2>
          <input value={quizTopic} onChange={e => setQuizTopic(e.target.value)} placeholder="e.g. Kinematics" />
          <button onClick={handleGenerateQuiz}>Generate Question</button>
          {quizData && (
            <div style={{ marginTop: '20px', padding: '15px', border: '1px solid #ddd', borderRadius: '8px' }}>
              <h3>{quizData.question}</h3>
              {quizData.options.map((opt, idx) => <p key={idx}><b>{idx + 1}.</b> {opt}</p>)}
              <details><summary>View Answer & Explanation</summary><p>{quizData.explanation}</p></details>
            </div>
          )}
        </div>
      )}

      {/* VIEW 2: AI ZERO */}
      {activeTab === 'chat' && (
        <div>
          <h2>🤖 AI Zero - Personal Tutor</h2>
          <div style={{ border: '1px solid #ccc', height: '300px', overflowY: 'scroll', padding: '10px', marginBottom: '10px', borderRadius: '5px' }}>
            {chatHistory.map((msg, idx) => (
              <div key={idx} style={{ margin: '10px 0', textAlign: msg.role === 'user' ? 'right' : 'left' }}>
                <span style={{ background: msg.role === 'user' ? '#e1ffc7' : '#f0f0f0', padding: '8px', borderRadius: '5px', display: 'inline-block' }}>
                  {msg.content}
                </span>
              </div>
            ))}
          </div>
          <input value={chatInput} onChange={e => setChatInput(e.target.value)} placeholder="Ask your JEE doubt here..." style={{ width: '70%', padding: '8px' }} />
          <button onClick={handleSendMessage} style={{ padding: '8px' }}>Send</button>
        </div>
      )}

      {/* VIEW 3: NOTES */}
      {activeTab === 'notes' && (
        <div>
          <h2>📝 Comprehensive Note Maker</h2>
          <input value={notesTopic} onChange={e => setNotesTopic(e.target.value)} placeholder="e.g. Electrostatics Formulas" />
          <button onClick={handleGenerateNotes}>Build Premium Notes</button>
          {generatedNotes && (
            <div style={{ whiteSpace: 'pre-wrap', background: '#fff9e6', padding: '20px', borderLeft: '5px solid #ffcc00', marginTop: '20px', fontFamily: 'monospace', borderRadius: '4px' }}>
              {generatedNotes}
            </div>
          )}
        </div>
      )}

      {/* VIEW 4: ABOUT US */}
      {activeTab === 'about' && (
        <div style={{ textAlign: 'center', padding: '40px 20px', background: '#f8fafc', borderRadius: '12px' }}>
          <h2 style={{ fontSize: '2rem', color: '#1e293b' }}>About Us</h2>
          <p style={{ fontSize: '1.2rem', color: '#475569', lineHeight: '1.6', marginTop: '20px' }}>
            Welcome to the advanced JEE preparation platform. Built to empower aspiring engineers 
            with AI-driven tools, zero-latency doubt solving, and structured note generation.
          </p>
          <div style={{ marginTop: '40px', padding: '20px', background: 'white', borderRadius: '8px', border: '1px solid #e2e8f0', display: 'inline-block' }}>
            <h3 style={{ margin: '0 0 10px 0' }}>Lakhan</h3>
            <p style={{ margin: '0', color: '#64748b' }}>Developer & Founder</p>
            <p style={{ marginTop: '15px', fontWeight: 'bold' }}>
              Contact Us: <a href="mailto:lakhankumar3363@gmail.com" style={{ color: '#2563eb', textDecoration: 'none' }}>lakhankumar3363@gmail.com</a>
            </p>
          </div>
        </div>
      )}
    </div>
  );
}