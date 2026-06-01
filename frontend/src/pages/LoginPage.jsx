import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await login(email, password);
      const role = res?.user?.role || '';
      navigate(role === 'ADMIN' ? '/' : '/student');
    } catch (err) {
      setError(err.message || 'Échec de connexion');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-bg"></div>
      <div className="login-card">
        <div className="login-logo">
          <div className="login-logo-mark">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M8 6v6M15 6v6M2 12h19.6M18 18h3s.5-1.7.8-4.2c.1-.7.2-1.4.2-1.8 0-2.5-3.9-8-9.2-8C7 4 3.5 9.5 3.5 12c0 .4 0 1.1.2 1.8C4 16.3 4.5 18 4.5 18h3M7 18a2 2 0 1 0 4 0M13 18a2 2 0 1 0 4 0"/>
            </svg>
          </div>
          <div>
            <div className="login-brand">UniTransit</div>
            <div className="login-brand-sub">Transport Universitaire</div>
          </div>
        </div>

        <h1 className="login-title">Connexion</h1>
        <p className="login-subtitle">Accédez à votre espace UniTransit — administration ou mobilité étudiante.</p>

        {error && (
          <div className="login-error">
            <span>⚠</span> {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="login-field">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@unitransit.dz"
              required
              autoFocus
            />
          </div>
          <div className="login-field">
            <label>Mot de passe</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>
          <button type="submit" className="login-submit" disabled={loading}>
            {loading ? 'Connexion...' : 'Se connecter'}
          </button>
        </form>

        <div className="login-footer">
          <span>UniTransit © 2026</span>
        </div>
      </div>
    </div>
  );
}
