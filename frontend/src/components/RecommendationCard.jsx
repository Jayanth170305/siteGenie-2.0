import React from 'react';
import { ExternalLink, Star, CheckCircle } from 'lucide-react';

export default function RecommendationCard({ rec, rank }) {
  const rankColors = ['#D4A843', '#C0C0C0', '#CD7F32', '#8899BB', '#8899BB'];
  const rankLabels = ['🥇 Best Match', '🥈 Runner Up', '🥉 Third Pick', '4th Choice', '5th Choice'];

  return (
    <div className="rec-card fade-up" style={{ padding: 24, animationDelay: `${rank * 0.1}s` }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
        <div>
          <span style={{
            fontSize: 11, fontWeight: 600, letterSpacing: '0.1em',
            color: rankColors[rank], textTransform: 'uppercase',
          }}>
            {rankLabels[rank]}
          </span>
          <h3 style={{
            fontFamily: 'Playfair Display, serif',
            fontSize: 20, fontWeight: 700, color: 'var(--text-primary)',
            marginTop: 4,
          }}>{rec.name}</h3>
          <a href={rec.url} target="_blank" rel="noopener noreferrer"
            style={{ color: 'var(--text-muted)', fontSize: 12, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4 }}>
            {rec.url.replace('https://', '')} <ExternalLink size={11} />
          </a>
        </div>
        {/* Score circle */}
        <div style={{
          width: 56, height: 56, borderRadius: '50%',
          background: `conic-gradient(var(--gold) ${rec.match_score * 3.6}deg, rgba(212,168,67,0.1) 0deg)`,
          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
          position: 'relative',
        }}>
          <div style={{
            width: 44, height: 44, borderRadius: '50%',
            background: 'var(--navy)', display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexDirection: 'column',
          }}>
            <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--gold)', lineHeight: 1 }}>{rec.match_score}</span>
            <span style={{ fontSize: 9, color: 'var(--text-muted)' }}>%</span>
          </div>
        </div>
      </div>

      {/* Reason */}
      <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 16, lineHeight: 1.6 }}>
        {rec.reason}
      </p>

      {/* Price */}
      <div style={{
        display: 'inline-block',
        background: 'rgba(212,168,67,0.1)', border: '1px solid rgba(212,168,67,0.25)',
        borderRadius: 20, padding: '4px 14px', marginBottom: 16,
        color: 'var(--gold-light)', fontSize: 13, fontWeight: 600,
      }}>
        💰 {rec.price_range}
      </div>

      {/* Pros */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 16 }}>
        {rec.pros?.slice(0, 3).map((p, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-muted)', fontSize: 13 }}>
            <CheckCircle size={13} color="#2DD4BF" style={{ flexShrink: 0 }} /> {p}
          </div>
        ))}
      </div>

      {/* Best for */}
      {rec.best_for && (
        <div style={{ fontSize: 12, color: 'var(--text-muted)', fontStyle: 'italic' }}>
          Best for: <span style={{ color: 'var(--gold-light)' }}>{rec.best_for}</span>
        </div>
      )}

      <a href={rec.url} target="_blank" rel="noopener noreferrer" className="btn-gold"
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 18, textDecoration: 'none', width: '100%' }}>
        Visit {rec.name} <ExternalLink size={14} />
      </a>
    </div>
  );
}
