import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import ReactMarkdown from 'react-markdown';

export default function PragatiChat() {
  const { user, API_URL } = useAuth();
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: `Namaste ${user.name}! I am Pragati AI, your intelligent assistant${user?.city_name ? ` for ${user.city_name}` : ''}.\n\nI can help you:\n- Track platform data and projects\n- Check local material prices\n- Get updates and resolve issues\n\nHow can I assist you today?`
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async (e) => {
    const userMsg = input.trim();
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setInput('');
    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/ai/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ message: userMsg })
      });

      const data = await res.json();
      if (res.ok) {
        setMessages(prev => [...prev, { role: 'assistant', content: data.response }]);
      } else {
        throw new Error(data.error);
      }
    } catch (err) {
      setMessages(prev => [...prev, { role: 'error', content: 'Connection failed. Please try again.' }]);
    }
    setLoading(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 120px)', background: 'var(--card-bg)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)', overflow: 'hidden' }}>
      <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-color)', background: 'var(--bg-color)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <div style={{ fontSize: '2rem' }}>🤖</div>
        <div>
          <h2 style={{ fontSize: '1.25rem', margin: 0 }}>Pragati AI</h2>
          <span style={{ fontSize: '0.875rem', color: 'var(--success-color)' }}>● Online</span>
        </div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {messages.map((msg, idx) => (
          <div key={idx} style={{
            alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
            maxWidth: '80%',
            background: msg.role === 'user' ? 'var(--primary-color)' : (msg.role === 'error' ? '#fef2f2' : '#f1f5f9'),
            color: msg.role === 'user' ? 'white' : (msg.role === 'error' ? 'var(--danger-color)' : 'var(--text-main)'),
            padding: '1rem',
            borderRadius: msg.role === 'user' ? '1rem 1rem 0 1rem' : '1rem 1rem 1rem 0',
            boxShadow: 'var(--shadow-sm)'
          }}>
            <div className="markdown-body" style={{ margin: 0 }}>
              <ReactMarkdown>
                {msg.content}
              </ReactMarkdown>
            </div>
          </div>
        ))}
        {loading && (
          <div style={{ alignSelf: 'flex-start', background: '#f1f5f9', padding: '1rem', borderRadius: '1rem 1rem 1rem 0', color: 'var(--text-secondary)' }}>
            Pragati is typing<span className="dot-blink">...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div style={{ padding: '1rem', borderTop: '1px solid var(--border-color)', background: 'var(--card-bg)' }}>
        <form onSubmit={sendMessage} style={{ display: 'flex', gap: '0.5rem' }}>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask Pragati about complaints, projects, or local prices..."
            disabled={loading}
            style={{ flex: 1, padding: '1rem', borderRadius: '99px' }}
          />
          <button type="submit" disabled={loading || !input.trim()} className="btn-primary" style={{ width: 'auto', padding: '0 2rem', borderRadius: '99px' }}>
            Send
          </button>
        </form>
      </div>
    </div>
  );
}
