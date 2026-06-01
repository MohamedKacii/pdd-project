import { useState, useEffect } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { notificationsApi } from '../api/auth';
import '../student.css';

const navItems = [
  { to: '/student', label: 'Accueil', icon: 'M3 13h8V3H3v10Zm10 8h8V3h-8v18ZM3 21h8v-6H3v6Z', end: true },
  { to: '/student/booking', label: 'Abonnement', icon: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01' },
  { to: '/student/tickets', label: 'Mes tickets', icon: 'M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2a3 3 0 0 0 0 6v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2a3 3 0 0 0 0-6V7Z' },
  { to: '/student/routes', label: 'Lignes & horaires', icon: 'M6 3v18M18 3v18M6 7h12M6 17h12' },
  { to: '/student/history', label: 'Historique', icon: 'M3 12a9 9 0 1 0 3-6.7M3 4v5h5M12 7v6l4 2' },
  { to: '/student/incidents', label: 'Incidents', icon: 'M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0zM12 9v4M12 17h.01' },
  { to: '/student/notifications', label: 'Notifications', icon: 'M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0', badge: true },
  { to: '/student/profile', label: 'Profil', icon: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21a8 8 0 0 1 16 0' },
];

const pageTitles = {
  '/student': 'Accueil étudiant',
  '/student/booking': 'Demande d\'abonnement',
  '/student/tickets': 'Mes tickets',
  '/student/routes': 'Lignes & horaires',
  '/student/history': 'Historique',
  '/student/incidents': 'Incidents',
  '/student/notifications': 'Notifications',
  '/student/profile': 'Profil',
};

export default function StudentLayout() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const title = pageTitles[location.pathname] || 'UniTransit';
  const initials = user ? (user.firstName?.[0] || '') + (user.lastName?.[0] || '') : 'ST';
  const today = new Date().toLocaleDateString('fr-FR', { weekday: 'long', hour: '2-digit', minute: '2-digit' });

  const fetchUnreadCount = async () => {
    try {
      const countData = await notificationsApi.getUnreadCount();
      setUnreadCount(countData.count || 0);
    } catch { /* silent */ }
  };

  // Refresh unread count when navigating back to layout or every 30s
  useEffect(() => {
    fetchUnreadCount();
    const interval = setInterval(fetchUnreadCount, 30000);
    return () => clearInterval(interval);
  }, [location.pathname]);

  // Close sidebar on navigation (mobile)
  useEffect(() => { setSidebarOpen(false); }, [location.pathname]);

  const handleLogout = () => { logout(); navigate('/login'); };



  return (
    <div className="student-app">
      {/* Mobile overlay */}
      <div className={`stu-overlay${sidebarOpen ? ' open' : ''}`} onClick={() => setSidebarOpen(false)} />

      {/* Sidebar */}
      <aside className={`stu-sidebar${sidebarOpen ? ' open' : ''}`}>
        <div className="stu-brand">
          <div className="stu-logo">
            <svg viewBox="0 0 24 24"><path d="M4 16.5V7.8C4 5.7 5.7 4 7.8 4h8.4C18.3 4 20 5.7 20 7.8v8.7c0 1.8-1.2 3.3-2.9 3.7l-1.1-2.4H8l-1.1 2.4A3.8 3.8 0 0 1 4 16.5Zm4-9.2v3.8h8V7.3H8Zm.3 6.2a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8Zm7.4 0a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8Z"/></svg>
          </div>
          <div>
            <div className="stu-brand-title">UniTransit</div>
            <div className="stu-brand-sub">Student Mobility App</div>
          </div>
        </div>

        <nav className="stu-nav">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `stu-nav-item${isActive ? ' active' : ''}`}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d={item.icon} />
              </svg>
              {item.label}
              {item.badge && unreadCount > 0 && (
                <span className="nav-badge" style={{ marginLeft: 'auto' }}>{unreadCount}</span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="stu-sidebar-footer">
          <div className="stu-user-mini">
            <div className="stu-avatar">{initials}</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="stu-user-name">{user ? `${user.firstName} ${user.lastName}` : 'Étudiant'}</div>
              <div className="stu-user-role">Étudiant · Campus</div>
            </div>
            <button className="stu-logout-btn" onClick={handleLogout} title="Déconnexion">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>
              </svg>
            </button>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="stu-main">
        <header className="stu-topbar">
          <button className="stu-hamburger" onClick={() => setSidebarOpen(true)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 12h18M3 6h18M3 18h18"/></svg>
          </button>
          <div className="stu-top-title">{title}</div>
          <div className="stu-search">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
            <input placeholder="Rechercher une ligne, un arrêt..." />
          </div>
          <div className="stu-chip">{today}</div>
          
          {/* Bell icon → navigate to notifications page */}
          <button
            className="icon-btn"
            onClick={() => navigate('/student/notifications')}
            title="Notifications"
            style={{ position: 'relative', background: 'rgba(255,255,255,.055)', border: '1px solid rgba(255,255,255,.10)', borderRadius: 8, width: 38, height: 38, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text2)' }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>
            {unreadCount > 0 && (
              <span style={{ position: 'absolute', top: -4, right: -4, background: 'var(--danger)', color: 'white', fontSize: 10, width: 16, height: 16, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                {unreadCount}
              </span>
            )}
          </button>

          <button className="icon-btn" onClick={toggleTheme} title="Changer le thème" style={{ background: 'rgba(255,255,255,.055)', border: '1px solid rgba(255,255,255,.10)', borderRadius: 8, width: 38, height: 38, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text2)' }}>
            {theme === 'dark' ? (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>
            ) : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
            )}
          </button>
        </header>
        <div className="stu-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
