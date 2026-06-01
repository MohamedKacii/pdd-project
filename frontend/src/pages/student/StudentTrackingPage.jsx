import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { stopsApi, routesApi, subscriptionsApi, studentProfilesApi } from '../../api';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const makeIcon = (color) => L.divIcon({
  className: 'custom-map-marker',
  html: `<div style="background:${color};width:18px;height:18px;border-radius:50%;border:3px solid rgba(255,255,255,.9);box-shadow:0 2px 12px ${color}88, 0 0 0 4px ${color}33;"></div>`,
  iconSize: [18, 18], iconAnchor: [9, 9], popupAnchor: [0, -14],
});
const COLORS = ['#b95cff', '#6dff9c', '#ffd166', '#55c7ff'];
const ALGIERS = [36.7525, 3.0420];

export default function StudentTrackingPage() {
  const { user } = useAuth();
  const { theme } = useTheme();
  const [stops, setStops] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [subs, setSubs] = useState([]);
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [realPath, setRealPath] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [st, rt] = await Promise.all([stopsApi.getAll(), routesApi.getAll()]);
        setStops(st); setRoutes(rt);
        if (user?.id) {
          try {
            const subData = await subscriptionsApi.getByStudent(user.id);
            const active = (Array.isArray(subData) ? subData : []).filter(s => s.isActive);
            setSubs(active);
            if (active.length > 0) setSelectedRoute(active[0].routeId);
          } catch { /* no subscriptions */ }
        }
      } catch { /* silent */ } finally { setLoading(false); }
    };
    load();
  }, [user]);

  // Fetch real path for selected route
  useEffect(() => {
    const fetchPath = async () => {
      if (!selectedRoute) { setRealPath(null); return; }
      const route = routes.find(r => r.id === selectedRoute);
      if (!route?.routeStops || route.routeStops.length < 2) { setRealPath(null); return; }
      const sorted = [...route.routeStops].sort((a, b) => a.stopOrder - b.stopOrder);
      const coords = sorted.map(rs => stops.find(s => s.id === rs.stopId)).filter(s => s?.latitude && s?.longitude);
      if (coords.length < 2) { setRealPath(null); return; }
      try {
        const str = coords.map(s => `${s.longitude},${s.latitude}`).join(';');
        const res = await fetch(`https://router.project-osrm.org/route/v1/driving/${str}?overview=full&geometries=geojson`);
        const data = await res.json();
        if (data.code === 'Ok' && data.routes?.[0]) setRealPath(data.routes[0].geometry.coordinates.map(c => [c[1], c[0]]));
        else setRealPath(null);
      } catch { setRealPath(null); }
    };
    if (routes.length > 0 && stops.length > 0) fetchPath();
  }, [selectedRoute, routes, stops]);

  if (loading) return <div className="stu-page-anim" style={{ display: 'flex', justifyContent: 'center', padding: 60 }}><div className="loading-spinner" /></div>;

  const route = routes.find(r => r.id === selectedRoute);
  const routeStopIds = route?.routeStops?.map(rs => rs.stopId) || [];
  const mapStops = stops.filter(s => routeStopIds.includes(s.id) && s.latitude && s.longitude);
  const center = mapStops.length > 0 ? [mapStops[0].latitude, mapStops[0].longitude] : ALGIERS;
  const tileUrl = theme === 'dark' ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png' : 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png';

  return (
    <div className="stu-page-anim">
      <div className="stu-page-grid">
        <div className="stu-map-card" style={{ minHeight: 540 }}>
          <div className="stu-map-head">
            Suivi live {route ? `— ${route.code}` : ''} <span className="stu-live">En approche</span>
          </div>
          <MapContainer center={center} zoom={14} style={{ width: '100%', height: '100%', minHeight: 540, borderRadius: 28 }} zoomControl={false}>
            <TileLayer url={tileUrl} attribution='&copy; CartoDB' />
            {mapStops.map(s => (
              <Marker key={s.id} position={[s.latitude, s.longitude]} icon={makeIcon('#b95cff')}>
                <Popup><strong>{s.name}</strong><br />{s.location}</Popup>
              </Marker>
            ))}
            {realPath && <Polyline positions={realPath} pathOptions={{ color: '#b95cff', weight: 4, opacity: 0.85, dashArray: '8 6' }} />}
          </MapContainer>
        </div>
        <div className="stu-card stu-panel">
          <div className="stu-card-inner">
            <div className="stu-card-title">Détails live</div>
            {subs.length > 1 && (
              <div className="stu-field" style={{ marginTop: 12, marginBottom: 12 }}>
                <label>Ligne</label>
                <select value={selectedRoute || ''} onChange={e => setSelectedRoute(parseInt(e.target.value))}>
                  {subs.map(s => { const r = routes.find(rt => rt.id === s.routeId); return <option key={s.id} value={s.routeId}>{r?.code || 'Route'} — {r?.name || ''}</option>; })}
                </select>
              </div>
            )}
            <div className="stu-list" style={{ marginTop: 14 }}>
              <div className="stu-mini-stat"><div className="stu-mini-num" style={{ color: 'var(--success)' }}>4 min</div><div className="stu-mini-label">Distance de ton arrêt</div></div>
              <div className="stu-mini-stat"><div className="stu-mini-num" style={{ color: 'var(--accent3)' }}>12</div><div className="stu-mini-label">Places disponibles</div></div>
              <div className="stu-mini-stat"><div className="stu-mini-num" style={{ color: 'var(--warning)' }}>B2</div><div className="stu-mini-label">Quai confirmé</div></div>
            </div>
            {subs.length === 0 && <div className="stu-empty" style={{ marginTop: 20 }}>Aucun abonnement actif pour le suivi</div>}
          </div>
        </div>
      </div>
    </div>
  );
}
