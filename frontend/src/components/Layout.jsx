import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';

export default function Layout() {
  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content">
        <div className="top-bar">
          <div className="top-bar-left">
            <div className="search-box">
              <span>🔍</span>
              <input type="text" placeholder="Rechercher lignes, bus, chauffeurs..." />
            </div>
          </div>
          <div className="top-bar-right">
            <span className="top-bar-title">Transport Admin</span>
            <div className="top-bar-icon">🔔</div>
            <div className="top-bar-icon">❓</div>
            <div className="avatar">AU</div>
          </div>
        </div>
        <div className="page-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
