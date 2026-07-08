import React, { useState, useRef, useEffect } from 'react';
import { Send, RefreshCw, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import api from '../lib/api';
import RecommendationCard from '../components/RecommendationCard';

const SUGGESTIONS = [
  'I need a website to buy shoes online',
  'Find me a website to convert images to PDF',
  'I want to learn Python programming',
  'Best website to order food late at night',
  'I want to invest in mutual funds',
  'Book a train ticket for this weekend',
  'Find a website to stream movies in Hindi',
  'I need an online tool to edit photos',
];

export default function Chat() {
  const [sessionId, setSessionId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [recommendations, setRecommendations] = useState(null);
  const [started, setStarted] = useState(false);
  const bottomRef = useRef();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const addMessage = (role, content) => {
    setMessages(m => [...m, { role, content, id: Date.now() + Math.random() }]);
  };

  const handleStart = async (query) => {
    if (!query.trim()) return;
    setStarted(true);
    setLoading(true);
    addMessage('user', query);
    setInput('');
    try {
      const { data } = await api.post('/api/chat/start', { query });
      setSessionId(data.session_id);
      if (data.type === 'final') {
        setRecommendations(data.result);
        setCompleted(true);
      } else {
        addMessage('assistant', data.message);
      }
    } catch {
      toast.error('Failed to reach the Genie. Try again!');
      setStarted(false);
    } finally {
      setLoading(false);
    }
  };

  const handleSend = async () => {
    if (!input.trim() || loading || completed) return;
    const msg = input.trim();
    addMessage('user', msg);
    setInput('');
    setLoading(true);
    try {
      const { data } = await api.post('/api/chat/message', { session_id: sessionId, message: msg });
      if (data.type === 'final') {
        setRecommendations(data.result);
        setCompleted(true);
      } else {
        addMessage('assistant', data.message);
      }
    } catch {
      toast.error('Something went wrong. Try again!');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSessionId(null);
    setMessages([]);
    setInput('');
    setLoading(false);
    setCompleted(false);
    setRecommendations(null);
    setStarted(false);
  };

  // ── Before start: show suggestion screen ──
  if (!started) {
    return (
      <div style={{ maxWidth: 700, margin: '0 auto', padding: '60px 24px', position: 'relative', zIndex: 1 }}>
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <div style={{ fontSize: 56, marginBottom: 16 }}>🧞</div>
          <h1 style={{ fontSize: 36, marginBottom: 8 }}>Your Wish is My Command</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 16 }}>
            Tell me what you're looking for, and I'll find the perfect website for you.
          </p>
        </div>

        {/* Quick suggestions */}
        <div style={{ marginBottom: 32 }}>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 14, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            Try asking…
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            {SUGGESTIONS.map(s => (
              <button key={s} className="chip" onClick={() => handleStart(s)}>{s}</button>
            ))}
          </div>
        </div>

        {/* Input */}
        <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end' }}>
          <textarea
            className="genie-input"
            placeholder="Describe what you need…"
            rows={3}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleStart(input); } }}
            style={{ resize: 'none', flex: 1 }}
          />
          <button className="btn-gold" onClick={() => handleStart(input)} disabled={!input.trim()}
            style={{ padding: '14px 20px', flexShrink: 0, display: 'flex', alignItems: 'center', gap: 6 }}>
            <Sparkles size={18} /> Wish
          </button>
        </div>
      </div>
    );
  }

  // ── Chat screen ──
  return (
    <div style={{ maxWidth: 750, margin: '0 auto', padding: '24px 24px 0', position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', minHeight: 'calc(100vh - 64px)' }}>
      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', paddingBottom: 120 }}>
        {messages.map((msg) => (
          <div key={msg.id} className="fade-up"
            style={{ display: 'flex', gap: 12, marginBottom: 20, flexDirection: msg.role === 'user' ? 'row-reverse' : 'row' }}>
            {/* Avatar */}
            <div style={{
              width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
              background: msg.role === 'user'
                ? 'linear-gradient(135deg, #162040, #0F1B35)'
                : 'linear-gradient(135deg, var(--gold), var(--gold-light))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              border: '1px solid var(--border)', fontSize: 18,
              boxShadow: msg.role === 'assistant' ? '0 0 12px rgba(212,168,67,0.3)' : 'none',
            }}>
              {msg.role === 'user' ? '👤' : '🧞'}
            </div>

            {/* Bubble */}
            <div className={msg.role === 'user' ? 'msg-user' : 'msg-genie'}
              style={{ maxWidth: '78%', padding: '14px 18px', fontSize: 14, lineHeight: 1.7, color: 'var(--text-primary)' }}>
              {msg.content}
            </div>
          </div>
        ))}

        {/* Thinking indicator */}
        {loading && (
          <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
            <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg, var(--gold), var(--gold-light))', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 18, boxShadow: '0 0 12px rgba(212,168,67,0.3)' }}>🧞</div>
            <div className="msg-genie" style={{ padding: '14px 20px', display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ color: 'var(--text-muted)', fontSize: 13, marginRight: 8 }}>Genie is thinking</span>
              <span className="dot-1" style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--gold)', display: 'inline-block' }} />
              <span className="dot-2" style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--gold)', display: 'inline-block' }} />
              <span className="dot-3" style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--gold)', display: 'inline-block' }} />
            </div>
          </div>
        )}

        {/* Recommendations grid */}
        {completed && recommendations && (
          <div className="fade-up" style={{ marginTop: 16, marginBottom: 32 }}>
            <div style={{ textAlign: 'center', marginBottom: 32 }}>
              <div style={{ fontSize: 40, marginBottom: 8 }}>✨</div>
              <h2 style={{ fontSize: 26, marginBottom: 4 }}>Your Recommendations</h2>
              <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>{recommendations.summary}</p>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 }}>
              {recommendations.recommendations?.map((rec, i) => (
                <RecommendationCard key={i} rec={rec} rank={i} />
              ))}
            </div>
          </div>
        )}

        {/* New wish button after completion */}
        {completed && (
          <div style={{ textAlign: 'center', paddingBottom: 40 }}>
            <button className="btn-gold" onClick={handleReset} style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <RefreshCw size={16} /> Make Another Wish
            </button>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input bar */}
      {!completed && (
        <div style={{
          position: 'sticky', bottom: 0,
          background: 'linear-gradient(transparent, var(--midnight) 30%)',
          paddingTop: 16, paddingBottom: 24,
        }}>
          <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end' }}>
            <textarea
              className="genie-input"
              placeholder="Answer the Genie's question…"
              rows={2}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
              style={{ resize: 'none', flex: 1 }}
            />
            <button className="btn-gold" onClick={handleSend} disabled={loading || !input.trim()}
              style={{ padding: '14px 20px', flexShrink: 0 }}>
              <Send size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
