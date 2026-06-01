import { useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import { useTheme } from '../context/ThemeContext';

const pageMeta = {
  '/': { title: 'Dashboard', bread: 'Overview · Live status' },
  '/buses': { title: 'Vehicles', bread: 'Fleet Management · All Buses' },
  '/drivers': { title: 'Drivers', bread: 'Driver Management · All Drivers' },
  '/routes': { title: 'Routes', bread: 'Route Management · All Routes' },
  '/stops': { title: 'Stops', bread: 'Stop Management · All Stops' },
  '/schedules': { title: 'Schedule', bread: 'Scheduling · Calendar' },
  '/trips': { title: 'Trips', bread: 'Trip Tracking · Today' },
  '/incidents': { title: 'Incidents', bread: 'Incident Management' },
  '/users': { title: 'Users', bread: 'User Management · All Users' },
  '/subscriptions': { title: 'Subscriptions', bread: 'Student Subscriptions' },
  '/assignments': { title: 'Assignments', bread: 'Bus Assignments' },
  '/analytics': { title: 'Analytics', bread: 'Insights · Performance' },
  '/notifications': { title: 'Notifications', bread: 'Alerts & Updates' },
  '/settings': { title: 'Settings', bread: 'Admin Configuration' },
};

const searchTargets = [
  { label: 'Dashboard', path: '/' },
  { label: 'Vehicles / Buses', path: '/buses' },
  { label: 'Routes / Lignes', path: '/routes' },
  { label: 'Schedules / Horaires', path: '/schedules' },
  { label: 'Trips / Trajets', path: '/trips' },
  { label: 'Subscriptions / Abonnements', path: '/subscriptions' },
  { label: 'Incidents', path: '/incidents' },
  { label: 'Users / Utilisateurs', path: '/users' },
  { label: 'Drivers / Chauffeurs', path: '/drivers' },
  { label: 'Stops / Arrêts', path: '/stops' },
  { label: 'Assignments / Affectations', path: '/assignments' },
  { label: 'Analytics', path: '/analytics' },
  { label: 'Notifications', path: '/notifications' },
  { label: 'Settings / Paramètres', path: '/settings' },
];

export default function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const meta = pageMeta[location.pathname] || { title: 'Dashboard', bread: '' };
  const today = new Date().toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' });

  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);

  const searchResults = searchQuery.length > 0
    ? searchTargets.filter(t => t.label.toLowerCase().includes(searchQuery.toLowerCase()))
    : [];

  const handleSearchNav = (path) => {
    navigate(path);
    setSearchQuery('');
    setSearchOpen(false);
  };

  return (
    <div className="app">
      <Sidebar />
      <div className="main">
        <div className="topbar">
          <div className="topbar-title">{meta.title}</div>
          <div className="topbar-search" style={{ position: 'relative' }}>
            <svg className="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>
            </svg>
            <input
              type="text"
              placeholder="Rechercher pages, bus, chauffeurs..."
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setSearchOpen(true); }}
              onFocus={() => setSearchOpen(true)}
              onBlur={() => setTimeout(() => setSearchOpen(false), 200)}
            />
            {searchOpen && searchResults.length > 0 && (
              <div className="search-dropdown">
                {searchResults.map(r => (
                  <div key={r.path} className="search-dropdown-item" onMouseDown={() => handleSearchNav(r.path)}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
                    {r.label}
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="topbar-actions">
            <div className="date-chip">{today}</div>
            <button className="icon-btn" onClick={() => navigate('/notifications')} title="Notifications">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>
              </svg>
              <div className="notif-dot"></div>
            </button>
            <button className="icon-btn" onClick={toggleTheme} title={theme === 'dark' ? 'Mode clair' : 'Mode sombre'}>
              {theme === 'dark' ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>
                </svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
                </svg>
              )}
            </button>
          </div>
        </div>
        <div className="content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
