import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { notificationsApi } from '../../api/auth';
import { stopsApi, routesApi, subscriptionsApi, schedulesApi } from '../../api';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

const makeIcon = (color) => L.divIcon({
  className: 'custom-map-marker',
  html: `<div style="background:${color};width:18px;height:18px;border-radius:50%;border:3px solid rgba(255,255,255,.9);box-shadow:0 2px 12px ${color}88, 0 0 0 4px ${color}33;"></div>`,
  iconSize: [18, 18], iconAnchor: [9, 9], popupAnchor: [0, -14],
});

const ROUTE_COLORS = ['#b95cff', '#6dff9c', '#ffd166', '#55c7ff', '#ff5f86', '#47d7ff'];
const ALGIERS_CENTER = [36.7525, 3.0420];

export default function StudentDashboardPage() {
  const { user } = useAuth();
  const { theme } = useTheme();
  const navigate = useNavigate();

  const [stops, setStops] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [realRoutes, setRealRoutes] = useState({});
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      const [stopsData, routesData, schedData] = await Promise.all([
        stopsApi.getAll(), routesApi.getAll(), schedulesApi.getAll(),
      ]);
      setStops(stopsData); setRoutes(routesData); setSchedules(schedData);

      try { const n = await notificationsApi.getAll(); setNotifications(Array.isArray(n) ? n.slice(0, 5) : []); } catch { setNotifications([]); }

      if (user?.id) {
        try {
          const subs = await subscriptionsApi.getByStudent(user.id);
          setSubscriptions(Array.isArray(subs) ? subs : []);
        } catch { setSubscriptions([]); }
      }
    } catch (e) { console.error('Dashboard load error:', e); } finally { setLoading(false); }
  }, [user]);

  useEffect(() => { loadData(); }, [loadData]);

  // Fetch OSRM real road paths for subscribed active routes
  useEffect(() => {
    const fetchRealRoutes = async () => {
      const activeSubscriptions = subscriptions.filter(s => s.isActive || s.status === 'ACTIVE');
      const subscribedRouteIds = activeSubscriptions.map(s => s.routeId);
      const routesToFetch = subscribedRouteIds.length > 0
        ? routes.filter(r => subscribedRouteIds.includes(r.id))
        : routes; // show all routes in gray if no subs

      const newRealRoutes = {};
      for (const route of routesToFetch) {
        if (!route.routeStops || route.routeStops.length < 2) continue;
        const sorted = [...route.routeStops].sort((a, b) => a.stopOrder - b.stopOrder);
        const coords = sorted.map(rs => stops.find(st => st.id === rs.stopId)).filter(s => s?.latitude && s?.longitude);
        if (coords.length < 2) continue;
        try {
          const coordsStr = coords.map(s => `${s.longitude},${s.latitude}`).join(';');
          const res = await fetch(`https://router.project-osrm.org/route/v1/driving/${coordsStr}?overview=full&geometries=geojson`);
          const data = await res.json();
          if (data.code === 'Ok' && data.routes?.[0]) {
            newRealRoutes[route.id] = data.routes[0].geometry.coordinates.map(c => [c[1], c[0]]);
          }
        } catch { /* skip */ }
      }
      setRealRoutes(newRealRoutes);
    };
    if (routes.length > 0 && stops.length > 0) fetchRealRoutes();
  }, [routes, stops, subscriptions]);

  if (loading) return <div className="stu-page-anim" style={{ display: 'flex', justifyContent: 'center', padding: 60 }}><div className="loading-spinner" /></div>;

  const activeSubs = subscriptions.filter(s => s.isActive || s.status === 'ACTIVE');
  const subscribedRouteIds = activeSubs.map(s => s.routeId);
  const subscribedRoutes = routes.filter(r => subscribedRouteIds.includes(r.id));
  const hasActiveSub = activeSubs.length > 0;
  const activeSub = activeSubs[0];
  const daysLeft = activeSub ? Math.max(0, Math.ceil((new Date(activeSub.endDate) - new Date()) / 86400000)) : 0;

  const tileUrl = theme === 'dark'
    ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png'
    : 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png';

  // Map: if no active subscriptions → show ALL routes in gray
  // If active subscriptions → show only subscribed routes in color
  const displayRoutes = hasActiveSub ? subscribedRoutes : routes;
  const routeLines = displayRoutes.map((route, i) => {
    if (!route.routeStops || route.routeStops.length < 2) return null;
    let coords;
    if (realRoutes[route.id]) { coords = realRoutes[route.id]; }
    else {
      const sorted = [...route.routeStops].sort((a, b) => a.stopOrder - b.stopOrder);
      coords = sorted.map(rs => { const s = stops.find(st => st.id === rs.stopId); return s?.latitude ? [s.latitude, s.longitude] : null; }).filter(Boolean);
    }
    if (coords.length < 2) return null;
    const color = hasActiveSub ? ROUTE_COLORS[i % ROUTE_COLORS.length] : '#888899';
    return { id: route.id, name: route.name, code: route.code, coords, color };
  }).filter(Boolean);

  // Stops for displayed routes
  const displayStopIds = new Set();
  displayRoutes.forEach(r => r.routeStops?.forEach(rs => displayStopIds.add(rs.stopId)));
  const mapStops = stops.filter(s => displayStopIds.has(s.id) && s.latitude && s.longitude);

  const nextSchedule = schedules.find(s => subscribedRouteIds.includes(s.routeId));
  const nextRoute = nextSchedule ? routes.find(r => r.id === nextSchedule.routeId) : subscribedRoutes[0];

  return (
    <div className="stu-page-anim">
      <div className="stu-dashboard">
        {/* Hero */}
        <div className="stu-hero stu-hero-area">
          <div>
            <div className="stu-eyebrow">Bonjour {user?.firstName || 'Étudiant'}</div>
            <h1>{hasActiveSub ? 'Ton prochain trajet est prêt.' : 'Bienvenue sur UniTransit !'}</h1>
            <p>{nextRoute ? `${nextRoute.code || ''} · ${nextRoute.departurePoint} → ${nextRoute.arrivalPoint}` : 'Souscris à un abonnement pour accéder au transport universitaire.'}</p>
          </div>
          <div className="stu-hero-actions">
            <button className="stu-btn stu-btn-primary" onClick={() => navigate('/student/booking')}>Souscrire à une ligne</button>
            <button className="stu-btn stu-btn-secondary" onClick={() => navigate('/student/tickets')}>Mes abonnements</button>
          </div>
        </div>

        {/* Map */}
        <div className="stu-map-card stu-map-area" style={{ position: 'relative' }}>
          <div className="stu-map-head">
            Campus Live Map <span className="stu-live">Live</span>
            {!hasActiveSub && (
              <span style={{ marginLeft: 10, fontSize: 11, color: 'var(--text3)', fontWeight: 600, opacity: 0.8 }}>Aperçu — Abonnez-vous pour voir vos lignes</span>
            )}
          </div>
          <MapContainer
            center={mapStops.length > 0 ? [mapStops[0].latitude, mapStops[0].longitude] : ALGIERS_CENTER}
            zoom={13}
            style={{ width: '100%', height: '100%', minHeight: 355, borderRadius: 28, filter: hasActiveSub ? 'none' : 'grayscale(60%) opacity(0.75)' }}
            zoomControl={false}
          >
            <TileLayer url={tileUrl} attribution='&copy; CartoDB' />
            {mapStops.map(stop => (
              <Marker key={stop.id} position={[stop.latitude, stop.longitude]} icon={makeIcon(hasActiveSub ? '#b95cff' : '#888899')}>
                <Popup><strong>{stop.name}</strong><br />{stop.location}</Popup>
              </Marker>
            ))}
            {routeLines.map(rl => (
              <Polyline key={rl.id} positions={rl.coords} pathOptions={{ color: rl.color, weight: 4, opacity: 0.8, dashArray: '8 6' }}>
                <Popup><strong>{rl.code}</strong> — {rl.name}</Popup>
              </Polyline>
            ))}
          </MapContainer>
          {!hasActiveSub && (
            <div style={{
              position: 'absolute', bottom: 24, left: '50%', transform: 'translateX(-50%)',
              background: 'rgba(30,30,50,0.88)', backdropFilter: 'blur(12px)',
              border: '1px solid rgba(185,92,255,0.25)', borderRadius: 16, padding: '10px 22px',
              color: 'var(--text2)', fontSize: 12, fontWeight: 700, zIndex: 500, whiteSpace: 'nowrap',
              textAlign: 'center',
            }}>
              🗺️ Aucun abonnement actif — carte en mode aperçu
            </div>
          )}
        </div>

        {/* Side cards */}
        <div className="stu-side-area">
          <div className="stu-card">
            <div className="stu-card-inner">
              <div className="stu-card-head"><div className="stu-card-title">Prochain trajet</div><span className="stu-card-more" onClick={() => navigate('/student/tickets')}>Détails</span></div>
              {nextRoute ? (
                <>
                  <div className="stu-route-row" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div className="stu-route-icon">🚌</div>
                    <div>
                      <div className="stu-route-main">{nextRoute.code} · {nextRoute.departurePoint} → {nextRoute.arrivalPoint}</div>
                      <div className="stu-route-sub">{nextSchedule ? `Départ ${nextSchedule.departureTime?.substring(0, 5)}` : 'Horaire non défini'}</div>
                    </div>
                  </div>
                  <div className="stu-eta-box" style={{ marginTop: 13 }}>
                    <div className="stu-mini-stat"><div className="stu-mini-num" style={{ color: 'var(--success)' }}>—</div><div className="stu-mini-label">ETA</div></div>
                    <div className="stu-mini-stat"><div className="stu-mini-num" style={{ color: 'var(--accent3)' }}>{activeSubs.length}</div><div className="stu-mini-label">Abonnements actifs</div></div>
                  </div>
                </>
              ) : <div className="stu-empty">Aucun abonnement actif — va dans Abonnement pour commencer</div>}
            </div>
          </div>

          <div className="stu-card">
            <div className="stu-card-inner">
              <div className="stu-card-head">
                <div className="stu-card-title">Pass étudiant</div>
                <span className={`stu-pill ${hasActiveSub ? 'success' : 'danger'}`}>{hasActiveSub ? 'Actif' : 'Inactif'}</span>
              </div>
              <div className="stu-big-price">{hasActiveSub ? daysLeft : '—'}<span style={{ fontSize: 16 }}> jours</span></div>
              <p className="stu-route-sub">{activeSub ? `Valide jusqu'au ${new Date(activeSub.endDate).toLocaleDateString('fr-FR')}` : 'Aucun abonnement actif'}</p>
              {/* No Gérer button — students go to booking to request */}
              <button className="stu-btn stu-btn-primary stu-btn-full" style={{ marginTop: 15 }} onClick={() => navigate('/student/booking')}>
                Souscrire à une ligne
              </button>
            </div>
          </div>
        </div>

        {/* Quick actions — removed Nouvelle réservation */}
        <div className="stu-actions-area">
          <div className="stu-card stu-quick" onClick={() => navigate('/student/tickets')}><div className="stu-quick-icon">▣</div><div><h3>Mes tickets</h3><p>Voir tes abonnements.</p></div></div>
          <div className="stu-card stu-quick" onClick={() => navigate('/student/routes')}><div className="stu-quick-icon">⌁</div><div><h3>Horaires lignes</h3><p>Prochains départs campus.</p></div></div>
          <div className="stu-card stu-quick" onClick={() => navigate('/student/incidents')}><div className="stu-quick-icon">⚠</div><div><h3>Signaler un incident</h3><p>Retard, objet perdu...</p></div></div>
          <div className="stu-card stu-quick" onClick={() => navigate('/student/booking')}><div className="stu-quick-icon">＋</div><div><h3>Nouvel abonnement</h3><p>Demander une ligne.</p></div></div>
        </div>

        {/* Schedules */}
        <div className="stu-card stu-schedule-area">
          <div className="stu-card-inner">
            <div className="stu-card-head"><div className="stu-card-title">Horaires disponibles</div><span className="stu-card-more" onClick={() => navigate('/student/routes')}>Tout voir</span></div>
            <div className="stu-list">
              {schedules.slice(0, 4).map(s => {
                const r = routes.find(rt => rt.id === s.routeId);
                return (
                  <div className="stu-trip" key={s.id}>
                    <div className="stu-route-icon">{r?.code?.substring(0, 2) || 'U'}</div>
                    <div><div className="stu-trip-line">{r ? `${r.departurePoint} → ${r.arrivalPoint}` : 'Ligne'}</div><div className="stu-trip-meta">{s.departureTime?.substring(0, 5)} — {s.arrivalTime?.substring(0, 5)} · {s.dayOfWeek}</div></div>
                    <span className={`stu-pill ${subscribedRouteIds.includes(s.routeId) ? 'success' : 'info'}`}>{subscribedRouteIds.includes(s.routeId) ? 'Abonné' : 'Dispo'}</span>
                  </div>
                );
              })}
              {schedules.length === 0 && <div className="stu-empty">Aucun horaire disponible</div>}
            </div>
          </div>
        </div>

        {/* Notifications */}
        <div className="stu-card stu-notif-area">
          <div className="stu-card-inner">
            <div className="stu-card-head"><div className="stu-card-title">Notifications récentes</div></div>
            {notifications.map(n => (
              <div className="stu-notif-item" key={n.id} style={{ opacity: n.isRead ? 0.6 : 1 }}>
                <div className={`stu-notif-icon ${n.type === 'SUCCESS' ? 'green' : n.type === 'WARNING' ? 'orange' : 'purple'}`}>
                  {n.type === 'SUCCESS' ? '✓' : n.type === 'WARNING' ? '!' : '↻'}
                </div>
                <div><div className="stu-notif-title">{n.title}</div><div className="stu-notif-desc">{n.description}</div></div>
                <div className="stu-notif-time">{n.createdAt ? new Date(n.createdAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : ''}</div>
              </div>
            ))}
            {notifications.length === 0 && <div className="stu-empty">Aucune notification</div>}
          </div>
        </div>
      </div>
    </div>
  );
}
