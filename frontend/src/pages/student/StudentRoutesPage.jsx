import { useEffect, useState } from 'react';
import { routesApi, schedulesApi, stopsApi } from '../../api';
import { useTheme } from '../../context/ThemeContext';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const makeIcon = (color) => L.divIcon({
  className: 'custom-map-marker',
  html: `<div style="background:${color};width:16px;height:16px;border-radius:50%;border:2px solid rgba(255,255,255,.9);box-shadow:0 2px 8px ${color}88;"></div>`,
  iconSize: [16, 16], iconAnchor: [8, 8], popupAnchor: [0, -12],
});

const ROUTE_COLORS = ['#b95cff', '#6dff9c', '#ffd166', '#55c7ff', '#ff5f86', '#47d7ff'];
const ALGIERS_CENTER = [36.7525, 3.0420];

export default function StudentRoutesPage() {
  const { theme } = useTheme();
  const [routes, setRoutes] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [stops, setStops] = useState([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [realRoutes, setRealRoutes] = useState({});

  useEffect(() => {
    Promise.all([routesApi.getAll(), schedulesApi.getAll(), stopsApi.getAll()])
      .then(([r, s, st]) => { setRoutes(r); setSchedules(s); setStops(st); })
      .finally(() => setLoading(false));
  }, []);

  const filtered = routes.filter(r =>
    !filter || r.name?.toLowerCase().includes(filter.toLowerCase()) || r.code?.toLowerCase().includes(filter.toLowerCase())
  );

  // Fetch OSRM real road paths for filtered routes
  useEffect(() => {
    const fetchRealRoutes = async () => {
      const newRealRoutes = { ...realRoutes };
      for (const route of filtered) {
        if (newRealRoutes[route.id] || !route.routeStops || route.routeStops.length < 2) continue;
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
    if (filtered.length > 0 && stops.length > 0) fetchRealRoutes();
  }, [filtered, stops]); // eslint-disable-line

  if (loading) return <div className="stu-page-anim" style={{ display:'flex', justifyContent:'center', padding:60 }}><div className="loading-spinner" /></div>;

  const tileUrl = theme === 'dark'
    ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png'
    : 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png';

  // Build route polylines
  const routeLines = filtered.map((route, i) => {
    if (!route.routeStops || route.routeStops.length < 2) return null;
    let coords;
    if (realRoutes[route.id]) { coords = realRoutes[route.id]; }
    else {
      const sorted = [...route.routeStops].sort((a, b) => a.stopOrder - b.stopOrder);
      coords = sorted.map(rs => { const s = stops.find(st => st.id === rs.stopId); return s?.latitude ? [s.latitude, s.longitude] : null; }).filter(Boolean);
    }
    if (coords.length < 2) return null;
    return { id: route.id, name: route.name, code: route.code, coords, color: ROUTE_COLORS[i % ROUTE_COLORS.length] };
  }).filter(Boolean);

  const displayStopIds = new Set();
  filtered.forEach(r => r.routeStops?.forEach(rs => displayStopIds.add(rs.stopId)));
  const mapStops = stops.filter(s => displayStopIds.has(s.id) && s.latitude && s.longitude);

  return (
    <div className="stu-page-anim">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        
        {/* Map Card */}
        <div className="stu-map-card" style={{ minHeight: 350, height: 350 }}>
          <div className="stu-map-head">Réseau de transport</div>
          <MapContainer center={mapStops.length > 0 ? [mapStops[0].latitude, mapStops[0].longitude] : ALGIERS_CENTER} zoom={13} style={{ width: '100%', height: '100%', borderRadius: 28 }} zoomControl={false}>
            <TileLayer url={tileUrl} attribution='&copy; CartoDB' />
            {mapStops.map(stop => (
              <Marker key={stop.id} position={[stop.latitude, stop.longitude]} icon={makeIcon('#b95cff')}>
                <Popup><strong>{stop.name}</strong><br />{stop.location}</Popup>
              </Marker>
            ))}
            {routeLines.map(rl => (
              <Polyline key={rl.id} positions={rl.coords} pathOptions={{ color: rl.color, weight: 4, opacity: 0.8, dashArray: '8 6' }}>
                <Popup><strong>{rl.code}</strong> — {rl.name}</Popup>
              </Polyline>
            ))}
          </MapContainer>
        </div>

        {/* Table Card */}
        <div className="stu-card stu-panel">
          <div className="stu-card-inner">
            <div className="stu-card-head">
              <div className="stu-card-title">Lignes & horaires</div>
              <div className="stu-field" style={{ width:220, margin:0 }}>
                <input placeholder="Filtrer les lignes..." value={filter} onChange={e => setFilter(e.target.value)} style={{ height:36 }} />
              </div>
            </div>
            <div className="table-wrap">
              <table className="stu-table">
                <thead><tr><th>Ligne</th><th>Trajet</th><th>Prochain départ</th><th>Arrêts</th><th>Statut</th></tr></thead>
                <tbody>
                  {filtered.map(r => {
                    const sched = schedules.find(s => s.routeId === r.id);
                    const stopCount = r.routeStops?.length || 0;
                    return (
                      <tr key={r.id}>
                        <td><strong>{r.code || `R${r.id}`}</strong></td>
                        <td>{r.departurePoint} → {r.arrivalPoint}</td>
                        <td>{sched?.departureTime?.substring(0,5) || '—'}</td>
                        <td>{stopCount} arrêts</td>
                        <td><span className="stu-pill success">À l'heure</span></td>
                      </tr>
                    );
                  })}
                  {filtered.length === 0 && <tr><td colSpan={5} style={{ textAlign:'center', padding:30 }}>Aucune ligne trouvée</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
