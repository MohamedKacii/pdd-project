import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useNavigate } from 'react-router-dom';

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h2>Paramètres</h2>
          <p>Configuration de l'application et du compte administrateur.</p>
        </div>
      </div>

      <div className="settings-grid">
        {/* Profile Card */}
        <div className="settings-card trango-card">
          <div className="settings-card-header">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
            <span>Profil Administrateur</span>
          </div>
          <div className="settings-profile">
            <div className="settings-avatar">
              {user ? (user.firstName?.[0] || '') + (user.lastName?.[0] || '') : 'AU'}
            </div>
            <div>
              <div className="settings-name">{user ? `${user.firstName} ${user.lastName}` : 'Admin User'}</div>
              <div className="settings-email">{user?.email || 'admin@unitransit.dz'}</div>
              <span className="badge-green" style={{ marginTop: 8, display: 'inline-block' }}>{user?.role || 'ADMIN'}</span>
            </div>
          </div>
        </div>

        {/* Appearance */}
        <div className="settings-card trango-card">
          <div className="settings-card-header">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>
            <span>Apparence</span>
          </div>
          <div className="settings-row">
            <div>
              <div className="settings-row-label">Thème</div>
              <div className="settings-row-desc">Basculer entre le mode sombre et clair</div>
            </div>
            <button className="theme-toggle-btn" onClick={toggleTheme}>
              <div className={`theme-toggle-track${theme === 'light' ? ' light' : ''}`}>
                <div className="theme-toggle-thumb">
                  {theme === 'dark' ? '🌙' : '☀️'}
                </div>
              </div>
              <span>{theme === 'dark' ? 'Mode sombre' : 'Mode clair'}</span>
            </button>
          </div>
        </div>

        {/* System Info */}
        <div className="settings-card trango-card">
          <div className="settings-card-header">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>
            <span>Système</span>
          </div>
          <div className="settings-info-grid">
            <div className="settings-info-item"><span>Version</span><strong>2.4.0</strong></div>
            <div className="settings-info-item"><span>API</span><strong>ASP.NET Core 8</strong></div>
            <div className="settings-info-item"><span>Base de données</span><strong>PostgreSQL 16</strong></div>
            <div className="settings-info-item"><span>Frontend</span><strong>React + Vite</strong></div>
          </div>
        </div>

        {/* Danger Zone */}
        <div className="settings-card trango-card settings-danger">
          <div className="settings-card-header">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0zM12 9v4M12 17h.01"/></svg>
            <span>Zone dangereuse</span>
          </div>
          <div className="settings-row">
            <div>
              <div className="settings-row-label">Déconnexion</div>
              <div className="settings-row-desc">Se déconnecter du panneau d'administration</div>
            </div>
            <button className="btn btn-danger" onClick={handleLogout}>
              Se déconnecter
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
