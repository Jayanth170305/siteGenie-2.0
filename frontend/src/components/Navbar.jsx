import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Sparkles, History, Grid3X3, LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path) => location.pathname === path ? 'active' : '';

  return (
    <nav style={{
      position: 'sticky', top: 0, zIndex: 100,
      background: 'rgba(11,17,32,0.85)',
      backdropFilter: 'blur(16px)',
      borderBottom: '1px solid var(--border)',
    }}>
      <div style={{
        maxWidth: 1200, margin: '0 auto',
        padding: '0 24px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        height: 64,
      }}>
        {/* Logo */}
        <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 36, height: 36, borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--gold), var(--gold-light))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 0 16px rgba(212,168,67,0.4)',
            fontSize: 18,
          }}>🧞</div>
          <span style={{
            fontFamily: 'Playfair Display, serif',
            fontSize: 22, fontWeight: 700,
            background: 'linear-gradient(135deg, var(--gold), var(--gold-light))',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          }}>Site Genie</span>
        </Link>

        {/* Desktop nav */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {user ? (
            <>
              <Link to="/chat" className={`nav-link ${isActive('/chat')}`} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Sparkles size={15} /> Ask Genie
              </Link>
              <Link to="/history" className={`nav-link ${isActive('/history')}`} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <History size={15} /> History
              </Link>
              <Link to="/categories" className={`nav-link ${isActive('/categories')}`} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Grid3X3 size={15} /> Browse
              </Link>
              <div style={{ width: 1, height: 24, background: 'var(--border)', margin: '0 8px' }} />
              <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>Hi, {user.name.split(' ')[0]}</span>
              <button onClick={handleLogout} className="btn-ghost" style={{ padding: '6px 14px', display: 'flex', alignItems: 'center', gap: 6 }}>
                <LogOut size={14} /> Out
              </button>
            </>
          ) : (
            <>
              <Link to="/categories" className={`nav-link ${isActive('/categories')}`}>Browse</Link>
              <Link to="/login" className="btn-ghost" style={{ padding: '8px 20px' }}>Login</Link>
              <Link to="/register" className="btn-gold" style={{ padding: '8px 20px', textDecoration: 'none', borderRadius: 10, fontSize: 14 }}>Get Started</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
