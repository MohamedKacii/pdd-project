import { useState, useEffect, useCallback } from 'react';
import { stopsApi } from '../api';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useTheme } from '../context/ThemeContext';

const pinIcon = L.divIcon({
  className: 'custom-map-marker',
  html: '<div style="background:#ff2f4b;width:16px;height:16px;border-radius:50%;border:3px solid white;box-shadow:0 2px 10px rgba(255,47,75,.5);"></div>',
  iconSize: [16, 16], iconAnchor: [8, 8],
});

function PickerMap({ lat, lng, onChange }) {
  const { theme } = useTheme();
  const tileUrl = theme === 'dark'
    ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png'
    : 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png';

  function ClickHandler() {
    useMapEvents({ click(e) { onChange(e.latlng.lat, e.latlng.lng); } });
    return null;
  }

  const center = lat && lng ? [parseFloat(lat), parseFloat(lng)] : [36.7525, 3.0420];
  const hasCoords = lat && lng && !isNaN(parseFloat(lat));

  return (
    <div style={{ height: 180, borderRadius: 10, overflow: 'hidden', border: '1px solid var(--border)', marginTop: 8 }}>
      <MapContainer center={center} zoom={hasCoords ? 15 : 13} style={{ height: '100%', width: '100%' }} zoomControl={false} attributionControl={false}>
        <TileLayer url={tileUrl} />
        <ClickHandler />
        {hasCoords && <Marker position={center} icon={pinIcon} />}
      </MapContainer>
    </div>
  );
}

export default function StopsPage() {
  const [stops, setStops] = useState([]);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ name: '', location: '', latitude: '', longitude: '' });
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [showPicker, setShowPicker] = useState(false);

  const load = useCallback(async () => { try { setStops(await stopsApi.getAll()); } catch (e) { console.error(e); } }, []);
  useEffect(() => { load(); }, [load]);

  const handleSave = async () => {
    try {
      setError('');
      const payload = {
        name: form.name,
        location: form.location,
        latitude: form.latitude ? parseFloat(form.latitude) : null,
        longitude: form.longitude ? parseFloat(form.longitude) : null,
      };
      modal === 'edit' ? await stopsApi.update(form.id, payload) : await stopsApi.create(payload);
      setModal(null);
      await load();
    } catch (e) { setError(e.message); }
  };

  const handleDeleteConfirm = async () => {
    try { await stopsApi.delete(deleteTarget); setDeleteTarget(null); await load(); }
    catch (e) { setDeleteTarget(null); alert(e.message); }
  };

  const openAdd = () => {
    setForm({ name: '', location: '', latitude: '', longitude: '' });
    setError('');
    setShowPicker(false);
    setModal('add');
  };

  const openEdit = (s) => {
    setForm({
      id: s.id,
      name: s.name,
      location: s.location,
      latitude: s.latitude ?? '',
      longitude: s.longitude ?? '',
    });
    setError('');
    setShowPicker(false);
    setModal('edit');
  };

  return (
    <>
      <div className="page-header">
        <div><h2>Stations / Arrêts</h2><p>Gérez les points d'arrêt du réseau avec coordonnées GPS.</p></div>
        <button className="btn btn-primary" onClick={openAdd}>+ Ajouter</button>
      </div>

      <div className="card">
        <table className="data-table">
          <thead><tr><th>Nom</th><th>Localisation</th><th>Latitude</th><th>Longitude</th><th>Actions</th></tr></thead>
          <tbody>
            {stops.map(s => (
              <tr key={s.id}>
                <td><strong>{s.name}</strong></td>
                <td>{s.location}</td>
                <td><code style={{ fontSize: 11 }}>{s.latitude?.toFixed(5) || '—'}</code></td>
                <td><code style={{ fontSize: 11 }}>{s.longitude?.toFixed(5) || '—'}</code></td>
                <td className="table-actions">
                  <button className="btn btn-outline btn-sm" onClick={() => openEdit(s)}>✏️</button>
                  <button className="btn btn-danger btn-sm" onClick={() => setDeleteTarget(s.id)}>🗑️</button>
                </td>
              </tr>
            ))}
            {stops.length === 0 && <tr><td colSpan={5}><div className="empty-state"><p>Aucune station.</p></div></td></tr>}
          </tbody>
        </table>
      </div>

      {modal && (
        <Modal title={modal === 'edit' ? 'Modifier Station' : 'Ajouter Station'} onClose={() => setModal(null)}
          footer={<><button className="btn btn-outline" onClick={() => setModal(null)}>Annuler</button><button className="btn btn-primary" onClick={handleSave}>Enregistrer</button></>}>
          {error && <p style={{ color: 'var(--red-500)', marginBottom: 12, fontSize: 13 }}>{error}</p>}
          <div className="form-group"><label>Nom</label><input className="form-control" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></div>
          <div className="form-group"><label>Localisation</label><input className="form-control" value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} /></div>
          <div className="form-row">
            <div className="form-group"><label>Latitude</label><input className="form-control" type="number" step="any" placeholder="36.7525" value={form.latitude} onChange={e => setForm({ ...form, latitude: e.target.value })} /></div>
            <div className="form-group"><label>Longitude</label><input className="form-control" type="number" step="any" placeholder="3.0420" value={form.longitude} onChange={e => setForm({ ...form, longitude: e.target.value })} /></div>
          </div>
          <button type="button" className="btn btn-outline btn-sm" style={{ marginTop: 4 }} onClick={() => setShowPicker(p => !p)}>
            {showPicker ? '🗺️ Masquer la carte' : '📍 Choisir sur la carte'}
          </button>
          {showPicker && (
            <PickerMap
              lat={form.latitude}
              lng={form.longitude}
              onChange={(lat, lng) => setForm({ ...form, latitude: lat.toFixed(6), longitude: lng.toFixed(6) })}
            />
          )}
        </Modal>
      )}

      {deleteTarget && <ConfirmDialog title="Supprimer cette station ?" message="Êtes-vous sûr de vouloir supprimer cette station ? Cette action est irréversible." onConfirm={handleDeleteConfirm} onCancel={() => setDeleteTarget(null)} />}
    </>
  );
}
