import { useState, useEffect, useCallback } from 'react';
import { notificationsApi } from '../api/auth';

const TYPE_META = {
  alert:   { label: 'Alerte',       color: 'var(--danger)',  bg: 'var(--danger-bg)',  icon: '🔴' },
  success: { label: 'Succès',       color: 'var(--success)', bg: 'var(--success-bg)', icon: '🟢' },
  warning: { label: 'Avertissement', color: 'var(--warning)', bg: 'var(--warning-bg)', icon: '🟡' },
  info:    { label: 'Information',   color: 'var(--info)',    bg: 'var(--info-bg)',    icon: '🔵' },
};

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "À l'instant";
  if (mins < 60) return `Il y a ${mins} min`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `Il y a ${hours}h`;
  const days = Math.floor(hours / 24);
  return `Il y a ${days}j`;
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  const load = useCallback(async () => {
    try {
      const data = await notificationsApi.getAll();
      setNotifications(data);
    } catch (e) {
      console.error('Failed to load notifications', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = filter === 'all' ? notifications : notifications.filter(n => n.type === filter);
  const unreadCount = notifications.filter(n => !n.isRead).length;

  const markAllRead = async () => {
    try {
      await notificationsApi.markAllRead();
      setNotifications(ns => ns.map(n => ({ ...n, isRead: true })));
    } catch (e) { console.error(e); }
  };

  const markRead = async (id) => {
    try {
      await notificationsApi.markRead(id);
      setNotifications(ns => ns.map(n => n.id === id ? { ...n, isRead: true } : n));
    } catch (e) { console.error(e); }
  };

  if (loading) return <div className="page"><div className="loading-spinner" /></div>;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h2>Notifications</h2>
          <p>{unreadCount} non lue{unreadCount !== 1 ? 's' : ''} · {notifications.length} total</p>
        </div>
        {unreadCount > 0 && (
          <div className="page-header-actions">
            <button className="btn btn-outline" onClick={markAllRead}>✓ Tout marquer comme lu</button>
          </div>
        )}
      </div>

      <div className="filter-tabs" style={{ marginBottom: 20 }}>
        {[
          { key: 'all', label: 'Toutes' },
          { key: 'alert', label: '🔴 Alertes' },
          { key: 'success', label: '🟢 Succès' },
          { key: 'warning', label: '🟡 Avertissements' },
          { key: 'info', label: '🔵 Informations' },
        ].map(f => (
          <button key={f.key} className={`filter-tab${filter === f.key ? ' active' : ''}`} onClick={() => setFilter(f.key)}>
            {f.label}
          </button>
        ))}
      </div>

      <div className="notif-page-list">
        {filtered.length === 0 && (
          <div className="empty-state" style={{ padding: 60, textAlign: 'center' }}>
            <p style={{ color: 'var(--text2)' }}>Aucune notification dans cette catégorie.</p>
          </div>
        )}
        {filtered.map(n => {
          const meta = TYPE_META[n.type] || TYPE_META.info;
          return (
            <div key={n.id}
              className={`notif-page-item${n.isRead ? ' read' : ' unread'}`}
              onClick={() => !n.isRead && markRead(n.id)}
              style={{ cursor: n.isRead ? 'default' : 'pointer' }}
            >
              <div className="notif-page-icon" style={{ background: meta.bg, color: meta.color }}>
                <span style={{ fontSize: 20 }}>{meta.icon}</span>
              </div>
              <div className="notif-page-body">
                <div className="notif-page-header">
                  <span className="notif-page-title">{n.title}</span>
                  <span className="notif-page-type-badge" style={{ background: meta.bg, color: meta.color }}>{meta.label}</span>
                </div>
                <p className="notif-page-desc">{n.description}</p>
                <span className="notif-page-time">{timeAgo(n.createdAt)}</span>
              </div>
              {!n.isRead && <div className="notif-page-unread-dot" />}
            </div>
          );
        })}
      </div>
    </div>
  );
}
