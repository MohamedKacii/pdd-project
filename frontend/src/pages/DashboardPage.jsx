import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { dashboardApi } from '../api/auth';
import { stopsApi, routesApi, routeStopsApi } from '../api';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import Modal from '../components/Modal';
import { useTheme } from '../context/ThemeContext';

// Fix leaflet default icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

const makeIcon = (color) => L.divIcon({
  className: 'custom-map-marker',
  html: `<div style="background:${color};width:18px;height:18px;border-radius:50%;border:3px solid rgba(255,255,255,.9);box-shadow:0 2px 12px ${color}88, 0 0 0 4px ${color}33;"></div>`,
  iconSize: [18, 18],
  iconAnchor: [9, 9],
  popupAnchor: [0, -14],
});

const ALGIERS_CENTER = [36.7525, 3.0420];

// Component for handling map clicks
function MapClickHandler({ onMapClick }) {
  useMapEvents({
    click(e) {
      onMapClick(e.latlng);
    },
  });
  return null;
}

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [stops, setStops] = useState([]);
  const [routes, setRoutes] = useState([]);
  const navigate = useNavigate();
  const { theme } = useTheme();

  // Map add stop modal
  const [addStopModal, setAddStopModal] = useState(false);
  const [newStop, setNewStop] = useState({ name: '', location: '', latitude: '', longitude: '' });
  const [addError, setAddError] = useState('');
  const [mapMode, setMapMode] = useState('view'); // 'view' | 'addStop' | 'addRoute'

  // Map add route state
  const [routeSource, setRouteSource] = useState(null);       // stop object
  const [routeDest, setRouteDest] = useState(null);            // stop object
  const [addRouteModal, setAddRouteModal] = useState(false);
  const [newRoute, setNewRoute] = useState({ code: '', name: '' });
  const [routeError, setRouteError] = useState('');

  const [previewRoute, setPreviewRoute] = useState(null);

  useEffect(() => {
    const fetchPreview = async () => {
      if (mapMode === 'addRoute' && routeSource && routeDest && routeSource.latitude && routeDest.latitude) {
        try {
          const coordsStr = `${routeSource.longitude},${routeSource.latitude};${routeDest.longitude},${routeDest.latitude}`;
          const url = `https://router.project-osrm.org/route/v1/driving/${coordsStr}?overview=full&geometries=geojson`;
          const res = await fetch(url);
          const data = await res.json();
          if (data.code === 'Ok' && data.routes && data.routes.length > 0) {
            setPreviewRoute(data.routes[0].geometry.coordinates.map(c => [c[1], c[0]]));
          } else {
             setPreviewRoute(null);
          }
        } catch (e) {
          setPreviewRoute(null);
        }
      } else {
        setPreviewRoute(null);
      }
    };
    fetchPreview();
  }, [mapMode, routeSource, routeDest]);

  const [realRoutes, setRealRoutes] = useState({});

  useEffect(() => {
    const fetchRealRoutes = async () => {
      const newRealRoutes = { ...realRoutes };
      let updated = false;

      for (const route of routes) {
        if (!route.routeStops || route.routeStops.length < 2) continue;
        if (newRealRoutes[route.id]) continue; // Already fetched

        const routeStopsSorted = [...route.routeStops].sort((a, b) => a.stopOrder - b.stopOrder);
        const coords = routeStopsSorted
          .map(rs => stops.find(st => st.id === rs.stopId))
          .filter(st => st && st.latitude && st.longitude)
          .map(st => `${st.longitude},${st.latitude}`);

        if (coords.length < 2) continue;

        try {
          const url = `https://router.project-osrm.org/route/v1/driving/${coords.join(';')}?overview=full&geometries=geojson`;
          const res = await fetch(url);
          const data = await res.json();
          if (data.code === 'Ok' && data.routes && data.routes.length > 0) {
            // OSRM GeoJSON gives [lon, lat], Leaflet wants [lat, lon]
            const pathCoords = data.routes[0].geometry.coordinates.map(c => [c[1], c[0]]);
            newRealRoutes[route.id] = pathCoords;
            updated = true;
          }
        } catch (e) {
          console.error(`Failed to fetch OSRM path for route ${route.id}`, e);
        }
      }

      if (updated) {
        setRealRoutes(newRealRoutes);
      }
    };

    if (routes.length > 0 && stops.length > 0) {
      fetchRealRoutes();
    }
  }, [routes, stops]);

  const loadData = useCallback(async () => {
    try {
      const [statsData, stopsData, routesData] = await Promise.all([
        dashboardApi.getStats(),
        stopsApi.getAll(),
        routesApi.getAll(),
      ]);
      setStats(statsData);
      setStops(stopsData);
      setRoutes(routesData);
    } catch {
      setStats(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const handleMapClick = (latlng) => {
    if (mapMode !== 'addStop') return;
    setNewStop({
      name: '',
      location: '',
      latitude: latlng.lat.toFixed(6),
      longitude: latlng.lng.toFixed(6),
    });
    setAddError('');
    setAddStopModal(true);
  };

  const handleSaveStop = async () => {
    try {
      setAddError('');
      if (!newStop.name.trim()) { setAddError('Le nom est requis.'); return; }
      if (!newStop.location.trim()) { setAddError('La localisation est requise.'); return; }
      await stopsApi.create({
        name: newStop.name,
        location: newStop.location,
        latitude: parseFloat(newStop.latitude) || null,
        longitude: parseFloat(newStop.longitude) || null,
      });
      setAddStopModal(false);
      setMapMode('view');
      await loadData();
    } catch (e) { setAddError(e.message); }
  };

  // Route creation: clicking a stop marker selects it
  const handleStopClickForRoute = (stop) => {
    if (mapMode !== 'addRoute') return;
    if (!routeSource) {
      setRouteSource(stop);
    } else if (!routeDest && stop.id !== routeSource.id) {
      setRouteDest(stop);
      setNewRoute({ code: '', name: '' });
      setRouteError('');
      setAddRouteModal(true);
    }
  };

  const handleSaveRoute = async () => {
    try {
      setRouteError('');
      if (!newRoute.code.trim()) { setRouteError('Le code est requis.'); return; }
      if (!newRoute.name.trim()) { setRouteError('Le nom est requis.'); return; }
      // 1. Create the route
      const created = await routesApi.create({
        code: newRoute.code,
        name: newRoute.name,
        departurePoint: routeSource.name,
        arrivalPoint: routeDest.name,
      });
      // 2. Link source and destination as route-stops
      await routeStopsApi.create({ routeId: created.id, stopId: routeSource.id, stopOrder: 1 });
      await routeStopsApi.create({ routeId: created.id, stopId: routeDest.id, stopOrder: 2 });
      // 3. Reset
      setAddRouteModal(false);
      setRouteSource(null);
      setRouteDest(null);
      setMapMode('view');
      await loadData();
    } catch (e) { setRouteError(e.message); }
  };

  const cancelRouteMode = () => {
    setMapMode('view');
    setRouteSource(null);
    setRouteDest(null);
    setAddRouteModal(false);
  };

  if (loading) return <div className="page"><div className="loading-spinner" /></div>;

  const s = stats || {};

  // Build route polylines from stops with coordinates or real paths
  const routeLines = routes.map((route) => {
    if (!route.routeStops || route.routeStops.length < 2) return null;
    
    let coords;
    if (realRoutes[route.id]) {
      coords = realRoutes[route.id];
    } else {
      const routeStopsSorted = [...route.routeStops].sort((a, b) => a.stopOrder - b.stopOrder);
      coords = routeStopsSorted
        .map(rs => {
          const stop = stops.find(st => st.id === rs.stopId);
          return stop?.latitude && stop?.longitude ? [stop.latitude, stop.longitude] : null;
        })
        .filter(Boolean);
    }
    
    if (coords.length < 2) return null;
    return { id: route.id, name: route.name, code: route.code, coords };
  }).filter(Boolean);

  const ROUTE_COLORS = ['#ff2f4b', '#35e2a9', '#ffbe55', '#5aa7ff', '#c084fc', '#f472b6'];

  const tileUrl = theme === 'dark'
    ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png'
    : 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png';

  return (
    <div className="page nova-dashboard">
      {/* Hero Section */}
      <div className="nova-hero trango-card">
        <div className="nova-hero-content">
          <div>
            <div className="nova-eyebrow"><span></span> Système opérationnel</div>
            <h1 className="nova-title"><span>Transport</span> Universitaire</h1>
            <p className="nova-subtitle">Vue d'ensemble en temps réel de l'infrastructure de transport.</p>
          </div>
          <div className="nova-kpis">
            <div className="nova-kpi" style={{'--kglow': 'rgba(53,226,169,.18)'}} onClick={() => navigate('/buses')}>
              <div className="nova-kpi-label">Bus actifs</div>
              <div className="nova-kpi-value" style={{color: 'var(--success)'}}>{s.activeBuses || 0}<small>/{s.totalBuses || 0}</small></div>
              <div className="nova-kpi-trend good">↑ En service</div>
            </div>
            <div className="nova-kpi" style={{'--kglow': 'rgba(255,47,75,.18)'}} onClick={() => navigate('/trips')}>
              <div className="nova-kpi-label">Trajets Aujourd'hui</div>
              <div className="nova-kpi-value">{s.todayTrips || 0}</div>
              <div className="nova-kpi-trend">{s.tripCompletionPct || 0}% complétés</div>
            </div>
            <div className="nova-kpi" style={{'--kglow': 'rgba(90,167,255,.18)'}} onClick={() => navigate('/subscriptions')}>
              <div className="nova-kpi-label">Abonnements</div>
              <div className="nova-kpi-value" style={{color: 'var(--info)'}}>{s.activeSubscriptions || 0}</div>
              <div className="nova-kpi-trend">Actifs</div>
            </div>
            <div className="nova-kpi" style={{'--kglow': 'rgba(255,190,85,.18)'}} onClick={() => navigate('/incidents')}>
              <div className="nova-kpi-label">Incidents</div>
              <div className="nova-kpi-value" style={{color: 'var(--warning)'}}>{s.activeIncidents || 0}</div>
              <div className="nova-kpi-trend">En cours</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="nova-main">
        {/* Interactive Leaflet Map */}
        <div className="nova-map-card trango-card">
          <div className="map-header-bar">
            <div className="map-heading">
              <div className="map-heading-title">Réseau de Transport</div>
              <div className="live-chip">LIVE</div>
            </div>
            <div className="map-toolbar">
              <button
                className={`btn btn-sm ${mapMode === 'addStop' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => { setMapMode(m => m === 'addStop' ? 'view' : 'addStop'); setRouteSource(null); setRouteDest(null); }}
                title="Cliquer sur la carte pour ajouter un arrêt"
              >
                {mapMode === 'addStop' ? '✕ Annuler' : '📍 Ajouter arrêt'}
              </button>
              <button
                className={`btn btn-sm ${mapMode === 'addRoute' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => { if (mapMode === 'addRoute') { cancelRouteMode(); } else { setMapMode('addRoute'); setRouteSource(null); setRouteDest(null); } }}
                title="Sélectionner 2 arrêts pour créer une ligne"
              >
                {mapMode === 'addRoute' ? '✕ Annuler' : '🛤️ Ajouter ligne'}
              </button>
              <button className="btn btn-outline btn-sm" onClick={() => navigate('/stops')}>
                Gérer arrêts
              </button>
              <button className="btn btn-outline btn-sm" onClick={() => navigate('/routes')}>
                Gérer lignes
              </button>
            </div>
          </div>

          <div className={`leaflet-map-wrap${mapMode === 'addStop' ? ' adding-mode' : ''}${mapMode === 'addRoute' ? ' adding-mode' : ''}`}>
            <MapContainer
              center={ALGIERS_CENTER}
              zoom={13}
              style={{ height: '420px', width: '100%', borderRadius: '0 0 16px 16px' }}
              zoomControl={true}
              attributionControl={false}
            >
              <TileLayer url={tileUrl} />
              <MapClickHandler onMapClick={handleMapClick} />

              {/* Stops as markers */}
              {stops.filter(st => st.latitude && st.longitude).map(st => {
                const isSource = routeSource?.id === st.id;
                const isDest = routeDest?.id === st.id;
                const color = isSource ? '#5aa7ff' : isDest ? '#ff2f4b' : '#35e2a9';
                return (
                  <Marker
                    key={st.id}
                    position={[st.latitude, st.longitude]}
                    icon={makeIcon(color)}
                    eventHandlers={{ click: () => handleStopClickForRoute(st) }}
                  >
                    <Popup>
                      <div className="map-popup">
                        <strong>{st.name}</strong>
                        {isSource && <div style={{ color: '#5aa7ff', fontWeight: 800, fontSize: 11 }}>🔵 Départ sélectionné</div>}
                        {isDest && <div style={{ color: '#ff2f4b', fontWeight: 800, fontSize: 11 }}>🔴 Arrivée sélectionnée</div>}
                        <div style={{ fontSize: 11, opacity: .7 }}>{st.location}</div>
                        <div style={{ fontSize: 10, opacity: .5, marginTop: 4 }}>
                          {st.latitude?.toFixed(4)}, {st.longitude?.toFixed(4)}
                        </div>
                      </div>
                    </Popup>
                  </Marker>
                );
              })}

              {/* Preview polyline for route being created */}
              {mapMode === 'addRoute' && routeSource && routeDest && routeSource.latitude && routeDest.latitude && (
                <Polyline
                  positions={previewRoute || [[routeSource.latitude, routeSource.longitude], [routeDest.latitude, routeDest.longitude]]}
                  pathOptions={{ color: '#c084fc', weight: 5, opacity: 0.9, dashArray: '12 8' }}
                />
              )}

              {/* Route polylines */}
              {routeLines.map((route, idx) => (
                <Polyline
                  key={route.id}
                  positions={route.coords}
                  pathOptions={{
                    color: ROUTE_COLORS[idx % ROUTE_COLORS.length],
                    weight: 4,
                    opacity: 0.8,
                    dashArray: '8 6',
                  }}
                />
              ))}
            </MapContainer>

            {mapMode === 'addStop' && (
              <div className="map-add-hint">
                📍 Cliquez sur la carte pour placer un arrêt
              </div>
            )}

            {mapMode === 'addRoute' && (
              <div className="map-add-hint" style={{ background: 'rgba(90,167,255,.9)' }}>
                🛤️ {!routeSource ? 'Cliquez un arrêt comme point de départ' : !routeDest ? 'Cliquez un 2ᵉ arrêt comme arrivée' : 'Ligne prête !'}
              </div>
            )}

            {/* Legend */}
            <div className="map-legend">
              {routeLines.map((r, i) => (
                <div key={r.id} className="legend-item">
                  <span className="legend-dot" style={{ background: ROUTE_COLORS[i % ROUTE_COLORS.length] }}></span>
                  {r.code} — {r.name}
                </div>
              ))}
              {routeLines.length === 0 && (
                <div className="legend-item" style={{ opacity: .5 }}>Aucune ligne avec arrêts géolocalisés</div>
              )}
            </div>
          </div>
        </div>

        {/* Status Grid */}
        <div className="nova-status-grid">
          <div className="nova-status trango-card" onClick={() => navigate('/buses')} style={{ cursor: 'pointer' }}>
            <div className="nova-status-top">
              <div className="nova-status-icon" style={{background:'var(--success-bg)', color:'var(--success)'}}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M8 6v6M15 6v6M2 12h19.6"/></svg>
              </div>
              <div className="nova-status-num" style={{color:'var(--success)'}}>{s.activeBuses || 0}</div>
            </div>
            <div className="nova-status-name">En Service</div>
            <div className="nova-status-desc">Véhicules opérationnels</div>
          </div>
          <div className="nova-status trango-card" onClick={() => navigate('/incidents')} style={{ cursor: 'pointer' }}>
            <div className="nova-status-top">
              <div className="nova-status-icon" style={{background:'var(--warning-bg)', color:'var(--warning)'}}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>
              </div>
              <div className="nova-status-num" style={{color:'var(--warning)'}}>{s.maintenanceBuses || 0}</div>
            </div>
            <div className="nova-status-name">Maintenance</div>
            <div className="nova-status-desc">Hors service</div>
          </div>
          <div className="nova-status trango-card" onClick={() => navigate('/routes')} style={{ cursor: 'pointer' }}>
            <div className="nova-status-top">
              <div className="nova-status-icon" style={{background:'var(--info-bg)', color:'var(--info)'}}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M9 20l-5.447-2.724A1 1 0 0 1 3 16.382V5.618a1 1 0 0 1 1.447-.894L9 7l6-3 5.553 2.776A1 1 0 0 1 21 7.618v10.764a1 1 0 0 1-1.447.894L15 17l-6 3z"/></svg>
              </div>
              <div className="nova-status-num" style={{color:'var(--info)'}}>{s.totalRoutes || 0}</div>
            </div>
            <div className="nova-status-name">Lignes</div>
            <div className="nova-status-desc">Itinéraires actifs</div>
          </div>
        </div>

        {/* Quick Navigation */}
        <div className="nova-quick-nav">
          <div className="nova-section-head">
            <div className="nova-section-title">Navigation rapide</div>
          </div>
          <div className="quick-nav-grid">
            {[
              { label: 'Véhicules', path: '/buses', icon: '🚌', color: 'var(--success)' },
              { label: 'Itinéraires', path: '/routes', icon: '🗺️', color: 'var(--info)' },
              { label: 'Horaires', path: '/schedules', icon: '📅', color: 'var(--accent2)' },
              { label: 'Trajets', path: '/trips', icon: '📍', color: 'var(--accent)' },
              { label: 'Abonnements', path: '/subscriptions', icon: '👥', color: 'var(--success)' },
              { label: 'Incidents', path: '/incidents', icon: '⚠️', color: 'var(--warning)' },
              { label: 'Chauffeurs', path: '/drivers', icon: '🧑‍✈️', color: 'var(--info)' },
              { label: 'Analytics', path: '/analytics', icon: '📊', color: 'var(--accent)' },
            ].map(item => (
              <button key={item.path} className="quick-nav-item" onClick={() => navigate(item.path)}>
                <span className="quick-nav-emoji">{item.icon}</span>
                <span className="quick-nav-label">{item.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Recent Incidents */}
        {s.recentIncidents && s.recentIncidents.length > 0 && (
          <div className="nova-panel trango-card">
            <div className="nova-section-head">
              <div className="nova-section-title">Incidents Récents</div>
              <span className="nova-link" onClick={() => navigate('/incidents')}>Voir tout →</span>
            </div>
            {s.recentIncidents.map((inc) => (
              <div key={inc.id} className="nova-alert" onClick={() => navigate('/incidents')} style={{ cursor: 'pointer' }}>
                <div className={`nova-alert-icon ${inc.status === 'EN_COURS' ? 'red' : inc.status === 'SIGNALE' ? 'orange' : 'green'}`}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0zM12 9v4M12 17h.01"/></svg>
                </div>
                <div>
                  <div className="nova-alert-title">{inc.category}</div>
                  <div className="nova-alert-desc">{inc.description?.substring(0, 60) || 'Aucune description'}</div>
                </div>
                <div className="nova-alert-time">{inc.status}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Side Panel */}
      <div className="nova-side">
        <div className="nova-panel trango-card">
          <div className="nova-section-head">
            <div className="nova-section-title">Indicateurs de Performance</div>
          </div>
          
          {/* Taux de complétion */}
          <div style={{ marginBottom: 20, marginTop: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 700, marginBottom: 6 }}>
              <span>Complétion des trajets</span>
              <span style={{ color: 'var(--success)' }}>{s.tripCompletionPct || 0}%</span>
            </div>
            <div style={{ background: 'var(--bg2)', height: 8, borderRadius: 4, overflow: 'hidden' }}>
              <div style={{ background: 'var(--success)', height: '100%', width: `${s.tripCompletionPct || 0}%`, borderRadius: 4 }}></div>
            </div>
            <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 4 }}>
              {s.completedTrips || 0} trajets terminés sur {s.todayTrips || 0} prévus
            </div>
          </div>

          {/* Disponibilité de la flotte */}
          <div style={{ marginBottom: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 700, marginBottom: 6 }}>
              <span>Disponibilité Flotte</span>
              <span style={{ color: 'var(--info)' }}>{s.totalBuses ? Math.round((s.activeBuses / s.totalBuses) * 100) : 0}%</span>
            </div>
            <div style={{ background: 'var(--bg2)', height: 8, borderRadius: 4, overflow: 'hidden' }}>
              <div style={{ background: 'var(--info)', height: '100%', width: `${s.totalBuses ? (s.activeBuses / s.totalBuses) * 100 : 0}%`, borderRadius: 4 }}></div>
            </div>
            <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 4 }}>
              {s.activeBuses || 0} bus en service sur {s.totalBuses || 0}
            </div>
          </div>

          {/* Occupation moyenne */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 700, marginBottom: 6 }}>
              <span>Occupation Moyenne</span>
              <span style={{ color: 'var(--warning)' }}>{s.avgOccupancy || 0} passagers/bus</span>
            </div>
            <div style={{ background: 'var(--bg2)', height: 8, borderRadius: 4, overflow: 'hidden' }}>
              <div style={{ background: 'var(--warning)', height: '100%', width: `${Math.min(100, ((s.avgOccupancy || 0) / 60) * 100)}%`, borderRadius: 4 }}></div>
            </div>
            <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 4 }}>
              Basé sur les données d'affluence du jour
            </div>
          </div>
        </div>
      </div>

      {/* Add Stop Modal */}
      {addStopModal && (
        <Modal title="Ajouter un arrêt" onClose={() => { setAddStopModal(false); setMapMode('view'); }}
          footer={<><button className="btn btn-outline" onClick={() => { setAddStopModal(false); setMapMode('view'); }}>Annuler</button><button className="btn btn-primary" onClick={handleSaveStop}>Créer l'arrêt</button></>}>
          {addError && <p style={{ color: 'var(--red-500)', marginBottom: 12, fontSize: 13 }}>{addError}</p>}
          <div className="form-group"><label>Nom de l'arrêt</label><input className="form-control" placeholder="Ex: Campus Central" value={newStop.name} onChange={e => setNewStop({ ...newStop, name: e.target.value })} /></div>
          <div className="form-group"><label>Localisation / Adresse</label><input className="form-control" placeholder="Ex: Rue de l'Université, Alger" value={newStop.location} onChange={e => setNewStop({ ...newStop, location: e.target.value })} /></div>
          <div className="form-row">
            <div className="form-group"><label>Latitude</label><input className="form-control" type="number" step="any" value={newStop.latitude} onChange={e => setNewStop({ ...newStop, latitude: e.target.value })} /></div>
            <div className="form-group"><label>Longitude</label><input className="form-control" type="number" step="any" value={newStop.longitude} onChange={e => setNewStop({ ...newStop, longitude: e.target.value })} /></div>
          </div>
          <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 4 }}>
            📍 Coordonnées pré-remplies depuis le clic sur la carte
          </div>
        </Modal>
      )}

      {/* Add Route Modal */}
      {addRouteModal && (
        <Modal title="Créer une ligne" onClose={cancelRouteMode}
          footer={<><button className="btn btn-outline" onClick={cancelRouteMode}>Annuler</button><button className="btn btn-primary" onClick={handleSaveRoute}>Créer la ligne</button></>}>
          {routeError && <p style={{ color: 'var(--red-500)', marginBottom: 12, fontSize: 13 }}>{routeError}</p>}
          <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
            <div style={{ flex: 1, padding: 12, borderRadius: 12, background: 'rgba(90,167,255,.1)', border: '1px solid rgba(90,167,255,.25)' }}>
              <div style={{ fontSize: 10, fontWeight: 900, color: '#5aa7ff', textTransform: 'uppercase', letterSpacing: '.5px' }}>🔵 Départ</div>
              <div style={{ fontSize: 14, fontWeight: 800, marginTop: 4 }}>{routeSource?.name}</div>
              <div style={{ fontSize: 11, opacity: .6, marginTop: 2 }}>{routeSource?.location}</div>
            </div>
            <div style={{ flex: 1, padding: 12, borderRadius: 12, background: 'rgba(255,47,75,.1)', border: '1px solid rgba(255,47,75,.25)' }}>
              <div style={{ fontSize: 10, fontWeight: 900, color: '#ff2f4b', textTransform: 'uppercase', letterSpacing: '.5px' }}>🔴 Arrivée</div>
              <div style={{ fontSize: 14, fontWeight: 800, marginTop: 4 }}>{routeDest?.name}</div>
              <div style={{ fontSize: 11, opacity: .6, marginTop: 2 }}>{routeDest?.location}</div>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group"><label>Code</label><input className="form-control" placeholder="Ex: L01" value={newRoute.code} onChange={e => setNewRoute({ ...newRoute, code: e.target.value })} /></div>
            <div className="form-group"><label>Nom de la ligne</label><input className="form-control" placeholder="Ex: Campus — Centre-ville" value={newRoute.name} onChange={e => setNewRoute({ ...newRoute, name: e.target.value })} /></div>
          </div>
          <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 4 }}>
            🛤️ Les points de départ et d'arrivée seront liés automatiquement à cette ligne.
          </div>
        </Modal>
      )}
    </div>
  );
}
