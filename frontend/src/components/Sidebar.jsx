import { NavLink } from 'react-router-dom';

const navItems = [
  { to: '/', icon: '📊', label: 'Dashboard' },
  { to: '/buses', icon: '🚌', label: 'Bus' },
  { to: '/drivers', icon: '👤', label: 'Chauffeurs' },
  { to: '/routes', icon: '🛣️', label: 'Lignes' },
  { to: '/stops', icon: '📍', label: 'Stations' },
  { to: '/schedules', icon: '🕐', label: 'Horaires' },
  { to: '/trips', icon: '📋', label: 'Trajets' },
  { to: '/incidents', icon: '⚠️', label: 'Incidents' },
  { to: '/users', icon: '👥', label: 'Utilisateurs' },
  { to: '/subscriptions', icon: '🎫', label: 'Abonnements' },
  { to: '/assignments', icon: '🔗', label: 'Affectations' },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-brand-icon">🚍</div>
        <div>
          <h1>UniTransit</h1>
          <span>Admin Console</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) => isActive ? 'active' : ''}
          >
            <span className="nav-icon">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <NavLink to="/" className="">
          <span className="nav-icon">⚙️</span>
          Paramètres
        </NavLink>
      </div>
    </aside>
  );
}
