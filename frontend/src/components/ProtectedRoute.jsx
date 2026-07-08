import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '80vh', gap: 8 }}>
        <span style={{ color: 'var(--gold)', fontSize: 28 }}>🧞</span>
        <span style={{ color: 'var(--text-muted)' }}>Awakening the Genie…</span>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  return children;
}
