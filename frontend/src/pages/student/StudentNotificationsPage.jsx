import { useState, useEffect, useCallback } from 'react';
import { notificationsApi } from '../../api/auth';

const TYPE_META = {
  ALERT:   { label: 'Alerte',         color: 'var(--danger)',  bg: 'var(--danger-bg)',  icon: '🔴' },
  SUCCESS: { label: 'Succès',         color: 'var(--success)', bg: 'var(--success-bg)', icon: '🟢' },
  WARNING: { label: 'Avertissement',  color: 'var(--warning)', bg: 'var(--warning-bg)', icon: '🟡' },
  INFO:    { label: 'Information',    color: 'var(--info)',    bg: 'var(--info-bg)',    icon: '🔵' },
  // lowercase aliases (backend may return either)
  alert:   { label: 'Alerte',         color: 'var(--danger)',  bg: 'var(--danger-bg)',  icon: '🔴' },
  success: { label: 'Succès',         color: 'var(--success)', bg: 'var(--success-bg)', icon: '🟢' },
  warning: { label: 'Avertissement',  color: 'var(--warning)', bg: 'var(--warning-bg)', icon: '🟡' },
  info:    { label: 'Information',    color: 'var(--info)',    bg: 'var(--info-bg)',    icon: '🔵' },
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

export default function StudentNotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  const load = useCallback(async () => {
    try {
      const data = await notificationsApi.getAll();
      setNotifications(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error('Failed to load notifications', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Auto mark-all-read when page is opened — clears the badge in the sidebar
  useEffect(() => {
    const autoMark = async () => {
      try { await notificationsApi.markAllRead(); } catch { /* silent */ }
    };
    autoMark();
  }, []);

  const filtered = filter === 'all'
    ? notifications
    : notifications.filter(n => (n.type || '').toLowerCase() === filter.toLowerCase());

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

  if (loading) return (
    <div className="stu-page-anim" style={{ display: 'flex', justifyContent: 'center', padding: 60 }}>
      <div className="loading-spinner" />
    </div>
  );

  return (
    <div className="stu-page-anim">
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, marginBottom: 22 }}>
        <div>
          <h2 style={{ fontSize: 22, fontWeight: 900, letterSpacing: '-0.5px', color: 'var(--text)' }}>Notifications</h2>
          <p style={{ fontSize: 13, color: 'var(--text2)', marginTop: 4 }}>
            {unreadCount} non lue{unreadCount !== 1 ? 's' : ''} · {notifications.length} au total
          </p>
        </div>
        {unreadCount > 0 && (
          <button
            className="stu-btn stu-btn-secondary"
            onClick={markAllRead}
            style={{ height: 36, fontSize: 12, padding: '0 16px', flexShrink: 0 }}
          >
            ✓ Tout marquer comme lu
          </button>
        )}
      </div>

      {/* Filter tabs */}
      <div className="filter-tabs" style={{ marginBottom: 20 }}>
        {[
          { key: 'all',     label: 'Toutes' },
          { key: 'alert',   label: '🔴 Alertes' },
          { key: 'success', label: '🟢 Succès' },
          { key: 'warning', label: '🟡 Avertissements' },
          { key: 'info',    label: '🔵 Informations' },
        ].map(f => (
          <button
            key={f.key}
            className={`filter-tab${filter === f.key ? ' active' : ''}`}
            onClick={() => setFilter(f.key)}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Notifications list */}
      <div className="notif-page-list">
        {filtered.length === 0 && (
          <div className="stu-card" style={{ padding: 60, textAlign: 'center' }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>🔔</div>
            <p style={{ color: 'var(--text2)', fontSize: 14 }}>Aucune notification dans cette catégorie.</p>
          </div>
        )}

        {filtered.map(n => {
          const meta = TYPE_META[n.type] || TYPE_META.INFO;
          return (
            <div
              key={n.id}
              className={`notif-page-item${n.isRead ? '' : ' unread'}`}
              onClick={() => !n.isRead && markRead(n.id)}
              style={{ cursor: n.isRead ? 'default' : 'pointer' }}
            >
              <div
                className="notif-page-icon"
                style={{ background: meta.bg, color: meta.color }}
              >
                <span style={{ fontSize: 20 }}>{meta.icon}</span>
              </div>

              <div className="notif-page-body">
                <div className="notif-page-header">
                  <span className="notif-page-title">{n.title}</span>
                  <span
                    className="notif-page-type-badge"
                    style={{ background: meta.bg, color: meta.color }}
                  >
                    {meta.label}
                  </span>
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
