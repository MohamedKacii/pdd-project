import { useState, useEffect, useCallback } from 'react';
import { tripsApi, schedulesApi, busesApi, driverProfilesApi } from '../api';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';

export default function TripsPage() {
  const [trips, setTrips] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [buses, setBuses] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ scheduleId: '', busId: '', driverId: '', tripDate: '', occupancyCount: 0, actualDeparture: '', actualArrival: '' });
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = useCallback(async () => {
    try {
      const [t, s, b, d] = await Promise.all([tripsApi.getAll(), schedulesApi.getAll(), busesApi.getAll(), driverProfilesApi.getAll()]);
      setTrips(t); setSchedules(s); setBuses(b); setDrivers(d);
    } catch (e) { console.error(e); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const handleSave = async () => {
    try {
      setError('');
      const data = { ...form, scheduleId: parseInt(form.scheduleId), busId: parseInt(form.busId), driverId: parseInt(form.driverId), occupancyCount: parseInt(form.occupancyCount) || 0 };
      modal === 'edit' ? await tripsApi.update(form.id, data) : await tripsApi.create(data);
      setModal(null); await load();
    } catch (e) { setError(e.message); }
  };

  const handleDeleteConfirm = async () => {
    try { await tripsApi.delete(deleteTarget); setDeleteTarget(null); await load(); }
    catch (e) { setDeleteTarget(null); alert(e.message); }
  };

  const getOccClass = (count, max) => { const pct = max > 0 ? (count / max) * 100 : 0; return pct >= 90 ? 'critical' : pct >= 70 ? 'high' : ''; };

  return (
    <>
      <div className="page-header">
        <div><h2>Trajets</h2><p>Suivi des trajets effectués et planifiés.</p></div>
        <button className="btn btn-primary" onClick={() => { setForm({ scheduleId: schedules[0]?.id || '', busId: buses[0]?.id || '', driverId: drivers[0]?.userId || '', tripDate: '', occupancyCount: 0, actualDeparture: '', actualArrival: '' }); setError(''); setModal('add'); }}>+ Ajouter</button>
      </div>

      <div className="stat-cards">
        <div className="stat-card"><div className="stat-card-label">Total Trajets</div><div className="stat-card-value">{trips.length}</div></div>
        <div className="stat-card"><div className="stat-card-label">Incidents Liés</div><div className="stat-card-value">{trips.reduce((s, t) => s + t.incidentCount, 0)}</div></div>
      </div>

      <div className="card">
        <table className="data-table">
          <thead><tr><th>Date</th><th>Ligne</th><th>Bus</th><th>Chauffeur</th><th>Horaire</th><th>Occupation</th><th>Incidents</th><th>Actions</th></tr></thead>
          <tbody>
            {trips.map(t => (
              <tr key={t.id}>
                <td>{new Date(t.tripDate).toLocaleDateString('fr-FR')}</td>
                <td>{t.routeName}</td><td>{t.busLicensePlate}</td><td>{t.driverName}</td>
                <td>{t.actualDeparture || t.plannedDeparture} → {t.actualArrival || t.plannedArrival}</td>
                <td><div className="occupancy-bar">
                  <div className="occupancy-bar-track"><div className={`occupancy-bar-fill ${getOccClass(t.occupancyCount, t.maxCapacity)}`} style={{ width: `${t.maxCapacity > 0 ? (t.occupancyCount / t.maxCapacity) * 100 : 0}%` }} /></div>
                  <span style={{ fontSize: 12 }}>{t.occupancyCount}/{t.maxCapacity}</span>
                </div></td>
                <td>{t.incidentCount > 0 ? <span className="badge badge-red">{t.incidentCount}</span> : <span style={{ color: 'var(--gray-400)' }}>0</span>}</td>
                <td className="table-actions">
                  <button className="btn btn-outline btn-sm" onClick={() => { setForm(t); setError(''); setModal('edit'); }}>✏️</button>
                  <button className="btn btn-danger btn-sm" onClick={() => setDeleteTarget(t.id)}>🗑️</button>
                </td>
              </tr>
            ))}
            {trips.length === 0 && <tr><td colSpan={8}><div className="empty-state"><p>Aucun trajet.</p></div></td></tr>}
          </tbody>
        </table>
      </div>

      {modal && (
        <Modal title={modal === 'edit' ? 'Modifier Trajet' : 'Ajouter Trajet'} onClose={() => setModal(null)}
          footer={<><button className="btn btn-outline" onClick={() => setModal(null)}>Annuler</button><button className="btn btn-primary" onClick={handleSave}>Enregistrer</button></>}>
          {error && <p style={{ color: 'var(--red-500)', marginBottom: 12, fontSize: 13 }}>{error}</p>}
          <div className="form-group"><label>Horaire</label>
            <select className="form-control" value={form.scheduleId} onChange={e => setForm({ ...form, scheduleId: e.target.value })}>
              {schedules.map(s => <option key={s.id} value={s.id}>{s.routeName} — {s.dayOfWeek} {s.departureTime}</option>)}
            </select>
          </div>
          <div className="form-row">
            <div className="form-group"><label>Bus</label>
              <select className="form-control" value={form.busId} onChange={e => setForm({ ...form, busId: e.target.value })}>
                {buses.map(b => <option key={b.id} value={b.id}>{b.licensePlate} ({b.maxCapacity} pl.)</option>)}
              </select>
            </div>
            <div className="form-group"><label>Chauffeur</label>
              <select className="form-control" value={form.driverId} onChange={e => setForm({ ...form, driverId: e.target.value })}>
                {drivers.map(d => <option key={d.userId} value={d.userId}>{d.firstName} {d.lastName}</option>)}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group"><label>Date du trajet</label><input type="date" className="form-control" value={form.tripDate?.substring(0, 10)} onChange={e => setForm({ ...form, tripDate: e.target.value })} /></div>
            <div className="form-group"><label>Passagers</label><input type="number" className="form-control" value={form.occupancyCount} onChange={e => setForm({ ...form, occupancyCount: e.target.value })} /></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label>Départ réel</label><input type="time" className="form-control" value={form.actualDeparture || ''} onChange={e => setForm({ ...form, actualDeparture: e.target.value })} /></div>
            <div className="form-group"><label>Arrivée réelle</label><input type="time" className="form-control" value={form.actualArrival || ''} onChange={e => setForm({ ...form, actualArrival: e.target.value })} /></div>
          </div>
        </Modal>
      )}

      {deleteTarget && <ConfirmDialog title="Supprimer ce trajet ?" message="Le trajet et ses incidents associés seront affectés. Êtes-vous sûr ?" onConfirm={handleDeleteConfirm} onCancel={() => setDeleteTarget(null)} />}
    </>
  );
}
