import { useState, useEffect, useCallback } from 'react';
import { schedulesApi, routesApi } from '../api';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';

export default function SchedulesPage() {
  const [schedules, setSchedules] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ routeId: '', dayOfWeek: '', departureTime: '', arrivalTime: '' });
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = useCallback(async () => {
    try {
      const [s, r] = await Promise.all([schedulesApi.getAll(), routesApi.getAll()]);
      setSchedules(s); setRoutes(r);
    } catch (e) { console.error(e); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const handleSave = async () => {
    try {
      setError('');
      const data = { ...form, routeId: parseInt(form.routeId) };
      modal === 'edit' ? await schedulesApi.update(form.id, data) : await schedulesApi.create(data);
      setModal(null); await load();
    } catch (e) { setError(e.message); }
  };

  const handleDeleteConfirm = async () => {
    try { await schedulesApi.delete(deleteTarget); setDeleteTarget(null); await load(); }
    catch (e) { setDeleteTarget(null); alert(e.message); }
  };

  const days = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];

  return (
    <>
      <div className="page-header">
        <div><h2>Horaires</h2><p>Planification hebdomadaire des départs et arrivées.</p></div>
        <button className="btn btn-primary" onClick={() => { setForm({ routeId: routes[0]?.id || '', dayOfWeek: 'Lundi', departureTime: '', arrivalTime: '' }); setError(''); setModal('add'); }}>+ Ajouter</button>
      </div>

      <div className="card">
        <table className="data-table">
          <thead><tr><th>Ligne</th><th>Jour</th><th>Départ</th><th>Arrivée</th><th>Actions</th></tr></thead>
          <tbody>
            {schedules.map(s => (
              <tr key={s.id}><td>{s.routeName}</td><td><span className="badge badge-blue">{s.dayOfWeek}</span></td><td>{s.departureTime}</td><td>{s.arrivalTime}</td>
                <td className="table-actions">
                  <button className="btn btn-outline btn-sm" onClick={() => { setForm(s); setError(''); setModal('edit'); }}>✏️</button>
                  <button className="btn btn-danger btn-sm" onClick={() => setDeleteTarget(s.id)}>🗑️</button>
                </td>
              </tr>
            ))}
            {schedules.length === 0 && <tr><td colSpan={5}><div className="empty-state"><p>Aucun horaire.</p></div></td></tr>}
          </tbody>
        </table>
      </div>

      {modal && (
        <Modal title={modal === 'edit' ? 'Modifier Horaire' : 'Ajouter Horaire'} onClose={() => setModal(null)}
          footer={<><button className="btn btn-outline" onClick={() => setModal(null)}>Annuler</button><button className="btn btn-primary" onClick={handleSave}>Enregistrer</button></>}>
          {error && <p style={{ color: 'var(--red-500)', marginBottom: 12, fontSize: 13 }}>{error}</p>}
          <div className="form-group"><label>Ligne</label>
            <select className="form-control" value={form.routeId} onChange={e => setForm({ ...form, routeId: e.target.value })}>
              {routes.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>
          </div>
          <div className="form-group"><label>Jour</label>
            <select className="form-control" value={form.dayOfWeek} onChange={e => setForm({ ...form, dayOfWeek: e.target.value })}>
              {days.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div className="form-row">
            <div className="form-group"><label>Heure de départ</label><input type="time" className="form-control" value={form.departureTime} onChange={e => setForm({ ...form, departureTime: e.target.value })} /></div>
            <div className="form-group"><label>Heure d'arrivée</label><input type="time" className="form-control" value={form.arrivalTime} onChange={e => setForm({ ...form, arrivalTime: e.target.value })} /></div>
          </div>
        </Modal>
      )}

      {deleteTarget && <ConfirmDialog title="Supprimer cet horaire ?" message="Êtes-vous sûr de vouloir supprimer cet horaire ?" onConfirm={handleDeleteConfirm} onCancel={() => setDeleteTarget(null)} />}
    </>
  );
}
