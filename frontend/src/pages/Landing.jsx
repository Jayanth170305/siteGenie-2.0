import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Shield, Zap, Star, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const CATEGORIES = [
  { emoji: '🛍️', name: 'Shopping' },
  { emoji: '🔧', name: 'Online Tools' },
  { emoji: '📚', name: 'Learning' },
  { emoji: '🎬', name: 'Entertainment' },
  { emoji: '📰', name: 'News' },
  { emoji: '💰', name: 'Finance' },
  { emoji: '✈️', name: 'Travel' },
  { emoji: '🍕', name: 'Food' },
  { emoji: '💪', name: 'Health' },
  { emoji: '💬', name: 'Social' },
];

const STEPS = [
  { icon: '💬', title: 'Tell the Genie', desc:"Describe what you're looking for in plain words. Example: 'I need a website to convert images to PDF.'"},
  { icon: '🧠', title: 'Genie Asks Questions', desc: 'The AI asks 2–4 smart questions about your budget, usage, and preferences.' },
  { icon: '✨', title: 'Get Recommendations', desc: 'Receive 3–5 ranked websites with match scores, pros, and prices in ₹.' },
];

const FEATURES = [
  { icon: <Sparkles size={20} color="var(--gold)" />, title: 'AI-Powered', desc: 'Claude Sonnet AI understands context and nuance to find your perfect match.' },
  { icon: <Shield size={20} color="var(--teal)" />, title: 'India-First', desc: 'All prices in ₹. Curated for Indian users with local platforms prioritised.' },
  { icon: <Zap size={20} color="#A78BFA" />, title: 'Instant Results', desc: 'Get recommendations in under 60 seconds with no ads, no affiliate bias.' },
  { icon: <Star size={20} color="#F87171" />, title: 'Save History', desc: 'Every recommendation is saved so you can revisit it anytime.' },
];

export default function Landing() {
  const { user } = useAuth();

  return (
    <div style={{ position: 'relative', zIndex: 1 }}>

      {/* ── Hero ── */}
      <section style={{ textAlign: 'center', padding: '100px 24px 80px', maxWidth: 800, margin: '0 auto' }}>
        <div className="fade-up" style={{ marginBottom: 20 }}>
          <span style={{
            background: 'var(--gold-dim)', border: '1px solid var(--border)',
            borderRadius: 20, padding: '6px 18px', fontSize: 13,
            color: 'var(--gold-light)', fontWeight: 500,
          }}>
            🧞 AI-Powered Website Recommender
          </span>
        </div>

        <h1 className="fade-up" style={{
          fontSize: 'clamp(42px, 7vw, 72px)', lineHeight: 1.15,
          fontWeight: 700, marginBottom: 24,
          animationDelay: '0.1s',
        }}>
          Your Wish,{' '}
          <span style={{
            background: 'linear-gradient(135deg, var(--gold), var(--gold-light))',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          }}>
            Granted
          </span>
        </h1>

        <p className="fade-up" style={{
          fontSize: 18, color: 'var(--text-muted)', maxWidth: 560, margin: '0 auto 40px',
          animationDelay: '0.2s',
        }}>
          Describe what you need. Site Genie's AI asks the right questions and recommends
          the perfect websites — ranked, explained, and priced in ₹.
        </p>

        <div className="fade-up" style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap', animationDelay: '0.3s' }}>
          <Link to={user ? "/chat" : "/register"} className="btn-gold"
            style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 8, fontSize: 16, padding: '14px 32px' }}>
            <Sparkles size={18} /> Make a Wish
          </Link>
          <Link to="/categories" className="btn-ghost"
            style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 8, fontSize: 16, padding: '14px 32px' }}>
            Browse Sites <ArrowRight size={16} />
          </Link>
        </div>

        {/* Floating demo card */}
        <div className="glass-card fade-up" style={{
          maxWidth: 480, margin: '60px auto 0',
          padding: 24, textAlign: 'left', animationDelay: '0.4s',
        }}>
          <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
            <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg, var(--gold), var(--gold-light))', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 18 }}>🧞</div>
            <div className="msg-genie" style={{ padding: '12px 16px', fontSize: 14, color: 'var(--text-muted)', flex: 1 }}>
              I need to find a website to buy shoes for my friend's wedding. 🧞
              <br /><br />
              <strong style={{ color: 'var(--gold-light)' }}>Genie:</strong> Great! Is your friend looking for premium designer brands, a wide range at mid-range prices, or the most budget-friendly options?
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {['Premium quality', 'Value for money', 'Budget-friendly'].map(c => (
              <span key={c} className="chip">{c}</span>
            ))}
          </div>
        </div>
      </section>

      {/* ── How it works ── */}
      <section style={{ padding: '80px 24px', maxWidth: 1000, margin: '0 auto' }}>
        <h2 style={{ textAlign: 'center', fontSize: 36, marginBottom: 8 }}>How the Magic Works</h2>
        <p style={{ textAlign: 'center', color: 'var(--text-muted)', marginBottom: 56 }}>Three simple steps to your perfect website</p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 24 }}>
          {STEPS.map((step, i) => (
            <div key={i} className="glass-card" style={{ padding: 28, textAlign: 'center' }}>
              <div style={{ fontSize: 40, marginBottom: 16 }}>{step.icon}</div>
              <div style={{
                width: 28, height: 28, borderRadius: '50%',
                background: 'var(--gold)', color: 'var(--midnight)',
                fontSize: 13, fontWeight: 700,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                margin: '0 auto 12px',
              }}>{i + 1}</div>
              <h3 style={{ fontSize: 18, marginBottom: 8 }}>{step.title}</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features ── */}
      <section style={{ padding: '0 24px 80px', maxWidth: 1000, margin: '0 auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 20 }}>
          {FEATURES.map((f, i) => (
            <div key={i} className="glass-card" style={{ padding: 24 }}>
              <div style={{ width: 40, height: 40, borderRadius: 12, background: 'var(--gold-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 14 }}>
                {f.icon}
              </div>
              <h4 style={{ fontSize: 16, marginBottom: 8 }}>{f.title}</h4>
              <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Category tiles ── */}
      <section style={{ padding: '0 24px 80px', maxWidth: 1000, margin: '0 auto' }}>
        <h2 style={{ textAlign: 'center', fontSize: 36, marginBottom: 8 }}>10 Categories</h2>
        <p style={{ textAlign: 'center', color: 'var(--text-muted)', marginBottom: 40 }}>40+ curated websites, hand-picked for Indian users</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center' }}>
          {CATEGORIES.map(cat => (
            <Link key={cat.name} to="/categories" style={{ textDecoration: 'none' }}>
              <div style={{
                background: 'var(--glass)', border: '1px solid var(--border)',
                borderRadius: 12, padding: '14px 20px',
                display: 'flex', alignItems: 'center', gap: 10,
                cursor: 'pointer', transition: 'all 0.2s',
                color: 'var(--text-primary)',
              }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--gold)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = 'none'; }}
              >
                <span style={{ fontSize: 20 }}>{cat.emoji}</span>
                <span style={{ fontSize: 14, fontWeight: 500 }}>{cat.name}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ── CTA ── */}
      <section style={{
        padding: '80px 24px', textAlign: 'center',
        background: 'linear-gradient(180deg, transparent, rgba(212,168,67,0.05))',
        borderTop: '1px solid var(--border)',
      }}>
        <h2 style={{ fontSize: 40, marginBottom: 16 }}>Ready to make a wish?</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: 32, fontSize: 16 }}>Join thousands of Indian users finding the right website every day.</p>
        <Link to={user ? "/chat" : "/register"} className="btn-gold"
          style={{ textDecoration: 'none', fontSize: 16, padding: '16px 40px', display: 'inline-flex', alignItems: 'center', gap: 10 }}>
          🧞 Ask the Genie — It's Free
        </Link>
      </section>
    </div>
  );
}
