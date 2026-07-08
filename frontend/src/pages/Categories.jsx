import React, { useState, useEffect } from 'react';
import { ExternalLink, Star } from 'lucide-react';
import { toast } from 'sonner';
import api from '../lib/api';

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [websites, setWebsites] = useState([]);
  const [activecat, setActivecat] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/api/categories'), api.get('/api/websites')])
      .then(([catRes, webRes]) => {
        setCategories(catRes.data);
        setWebsites(webRes.data);
      })
      .catch(() => toast.error('Failed to load data'))
      .finally(() => setLoading(false));
  }, []);

  const filtered = activecat === 'all' ? websites : websites.filter(w => w.category === activecat);

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '48px 24px', position: 'relative', zIndex: 1 }}>
      <div style={{ marginBottom: 40 }}>
        <h1 style={{ fontSize: 36, marginBottom: 8 }}>Browse All Websites</h1>
        <p style={{ color: 'var(--text-muted)' }}>40+ hand-curated websites across 10 categories, priced in ₹.</p>
      </div>

      {/* Category filter tabs */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 36 }}>
        <button
          className={activecat === 'all' ? 'btn-gold' : 'btn-ghost'}
          style={{ padding: '8px 18px', fontSize: 13 }}
          onClick={() => setActivecat('all')}>
          All ({websites.length})
        </button>
        {categories.map(cat => (
          <button
            key={cat.id}
            className={activecat === cat.id ? 'btn-gold' : 'btn-ghost'}
            style={{ padding: '8px 18px', fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}
            onClick={() => setActivecat(cat.id)}>
            {cat.icon} {cat.name}
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)' }}>Loading…</div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 }}>
          {filtered.map(site => (
            <div key={site.id} className="rec-card" style={{ padding: 22 }}>
              {/* Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                <div>
                  <h3 style={{ fontSize: 17, fontFamily: 'Playfair Display, serif', fontWeight: 700 }}>{site.name}</h3>
                  <a href={site.url} target="_blank" rel="noopener noreferrer"
                    style={{ fontSize: 11, color: 'var(--text-muted)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 3, marginTop: 2 }}>
                    {site.url.replace('https://', '')} <ExternalLink size={10} />
                  </a>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <Star size={13} color="var(--gold)" fill="var(--gold)" />
                  <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--gold)' }}>{site.rating}</span>
                </div>
              </div>

              {/* Description */}
              <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 12, lineHeight: 1.6 }}>{site.description}</p>

              {/* Price tag */}
              <div style={{
                display: 'inline-block', marginBottom: 12,
                background: 'rgba(212,168,67,0.1)', border: '1px solid rgba(212,168,67,0.2)',
                borderRadius: 20, padding: '3px 12px',
                color: 'var(--gold-light)', fontSize: 12, fontWeight: 600,
              }}>
                💰 {site.price_range}
              </div>

              {/* Pros */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 14 }}>
                {site.pros.slice(0, 2).map((p, i) => (
                  <p key={i} style={{ fontSize: 12, color: 'var(--text-muted)' }}>✓ {p}</p>
                ))}
              </div>

              {/* Tags */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 16 }}>
                {site.tags.map(tag => (
                  <span key={tag} style={{
                    fontSize: 11, background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    borderRadius: 20, padding: '2px 10px',
                    color: 'var(--text-muted)',
                  }}>#{tag}</span>
                ))}
              </div>

              <a href={site.url} target="_blank" rel="noopener noreferrer"
                className="btn-ghost"
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, textDecoration: 'none', width: '100%', fontSize: 13 }}>
                Visit <ExternalLink size={13} />
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
