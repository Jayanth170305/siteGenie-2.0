import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trash2, ChevronRight, Clock, CheckCircle2, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import api from '../lib/api';
import RecommendationCard from '../components/RecommendationCard';

export default function History() {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/api/recommendations')
      .then(r => setSessions(r.data))
      .catch(() => toast.error('Failed to load history'))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    try {
      await api.delete(`/api/recommendations/${id}`);
      setSessions(s => s.filter(x => x.id !== id));
      if (selected?.id === id) setSelected(null);
      toast.success('Wish deleted');
    } catch {
      toast.error('Delete failed');
    }
  };

  const handleSelect = async (session) => {
    if (selected?.id === session.id) { setSelected(null); return; }
    try {
      const { data } = await api.get(`/api/recommendations/${session.id}`);
      setSelected(data);
    } catch {
      toast.error('Failed to load session');
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: 10, position: 'relative', zIndex: 1 }}>
        <Loader2 size={20} color="var(--gold)" style={{ animation: 'spin 1s linear infinite' }} />
        <span style={{ color: 'var(--text-muted)' }}>Loading your wishes…</span>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '48px 24px', position: 'relative', zIndex: 1 }}>
      <div style={{ marginBottom: 40 }}>
        <h1 style={{ fontSize: 36, marginBottom: 8 }}>Wish History</h1>
        <p style={{ color: 'var(--text-muted)' }}>Your past recommendations — click any wish to expand it.</p>
      </div>

      {sessions.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '80px 0' }}>
          <div style={{ fontSize: 56, marginBottom: 16 }}>🧞</div>
          <h3 style={{ fontSize: 22, marginBottom: 8 }}>No wishes yet</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: 24 }}>Make your first wish and the Genie will save it here.</p>
          <button className="btn-gold" onClick={() => navigate('/chat')}>Make a Wish</button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {sessions.map(session => (
            <div key={session.id}>
              <div className="glass-card" style={{ padding: 20, cursor: 'pointer', transition: 'border-color 0.2s', borderColor: selected?.id === session.id ? 'rgba(212,168,67,0.5)' : 'var(--border)' }}
                onClick={() => handleSelect(session)}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                      {session.status === 'completed'
                        ? <CheckCircle2 size={15} color="#2DD4BF" />
                        : <Clock size={15} color="var(--text-muted)" />
                      }
                      <span style={{
                        fontSize: 11, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase',
                        color: session.status === 'completed' ? '#2DD4BF' : 'var(--text-muted)',
                      }}>
                        {session.status === 'completed' ? 'Completed' : 'In progress'}
                      </span>
                    </div>
                    <p style={{ fontWeight: 600, fontSize: 16, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {session.initial_query}
                    </p>
                    <p style={{ color: 'var(--text-muted)', fontSize: 12, marginTop: 4 }}>
                      {new Date(session.created_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                      {session.result?.recommendations && ` · ${session.result.recommendations.length} recommendations`}
                    </p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginLeft: 16, flexShrink: 0 }}>
                    <button onClick={e => handleDelete(session.id, e)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', transition: 'color 0.2s', padding: 6 }}
                      onMouseEnter={e => e.currentTarget.style.color = '#F87171'}
                      onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}>
                      <Trash2 size={16} />
                    </button>
                    <ChevronRight size={18} color="var(--text-muted)"
                      style={{ transition: 'transform 0.2s', transform: selected?.id === session.id ? 'rotate(90deg)' : 'none' }} />
                  </div>
                </div>
              </div>

              {/* Expanded: conversation + recs */}
              {selected?.id === session.id && (
                <div className="fade-up" style={{ marginTop: 12, padding: '0 8px' }}>
                  {/* Conversation replay */}
                  <div className="glass-card" style={{ padding: 20, marginBottom: 20 }}>
                    <h4 style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 14, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Conversation</h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                      {selected.messages.map((msg, i) => (
                        <div key={i} style={{ display: 'flex', gap: 10, flexDirection: msg.role === 'user' ? 'row-reverse' : 'row' }}>
                          <div style={{
                            width: 28, height: 28, borderRadius: '50%', flexShrink: 0, fontSize: 14,
                            background: msg.role === 'user' ? 'var(--navy-light)' : 'linear-gradient(135deg, var(--gold), var(--gold-light))',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            border: '1px solid var(--border)',
                          }}>
                            {msg.role === 'user' ? '👤' : '🧞'}
                          </div>
                          <div className={msg.role === 'user' ? 'msg-user' : 'msg-genie'}
                            style={{ maxWidth: '80%', padding: '10px 14px', fontSize: 13, color: 'var(--text-primary)' }}>
                            {msg.content}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Recommendations */}
                  {selected.result?.recommendations && (
                    <div>
                      <h4 style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 14, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Recommendations</h4>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
                        {selected.result.recommendations.map((rec, i) => (
                          <RecommendationCard key={i} rec={rec} rank={i} />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
