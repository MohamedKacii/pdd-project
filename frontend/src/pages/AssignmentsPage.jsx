import { useState, useEffect, useCallback } from 'react';
import { busAssignmentsApi, busesApi, routesApi } from '../api';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';

export default function AssignmentsPage() {
  const [assignments, setAssignments] = useState([]);
  const [buses, setBuses] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ busId: '', routeId: '', startDate: '', endDate: '', status: 'ACTIVE' });
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = useCallback(async () => {
    try {
      const [a, b, r] = await Promise.all([busAssignmentsApi.getAll(), busesApi.getAll(), routesApi.getAll()]);
      setAssignments(a); setBuses(b); setRoutes(r);
    } catch (e) { console.error(e); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const handleSave = async () => {
    try {
      setError('');
      const data = { ...form, busId: parseInt(form.busId), routeId: parseInt(form.routeId) };
      modal === 'edit' ? await busAssignmentsApi.update(form.id, data) : await busAssignmentsApi.create(data);
      setModal(null); await load();
    } catch (e) { setError(e.message); }
  };

  const handleDeleteConfirm = async () => {
    try { await busAssignmentsApi.delete(deleteTarget); setDeleteTarget(null); await load(); }
    catch (e) { setDeleteTarget(null); alert(e.message); }
  };

  const statusBadge = { ACTIVE: 'badge-green', INACTIVE: 'badge-gray', COMPLETED: 'badge-blue' };

  return (
    <>
      <div className="page-header">
        <div><h2>Affectations Bus</h2><p>Affectation des bus aux lignes de transport.</p></div>
        <button className="btn btn-primary" onClick={() => { setForm({ busId: buses[0]?.id || '', routeId: routes[0]?.id || '', startDate: '', endDate: '', status: 'ACTIVE' }); setError(''); setModal('add'); }}>+ Ajouter</button>
      </div>

      <div className="stat-cards">
        <div className="stat-card"><div className="stat-card-label">Total</div><div className="stat-card-value">{assignments.length}</div></div>
        <div className="stat-card"><div className="stat-card-label">Actives</div><div className="stat-card-value">{assignments.filter(a => a.status === 'ACTIVE').length}</div></div>
      </div>

      <div className="card">
        <table className="data-table">
          <thead><tr><th>Bus</th><th>Ligne</th><th>Début</th><th>Fin</th><th>Statut</th><th>Actions</th></tr></thead>
          <tbody>
            {assignments.map(a => (
              <tr key={a.id}>
                <td>{a.busLicensePlate}</td><td>{a.routeName}</td>
                <td>{new Date(a.startDate).toLocaleDateString('fr-FR')}</td><td>{new Date(a.endDate).toLocaleDateString('fr-FR')}</td>
                <td><span className={`badge ${statusBadge[a.status] || 'badge-gray'}`}>{a.status}</span></td>
                <td className="table-actions">
                  <button className="btn btn-outline btn-sm" onClick={() => { setForm(a); setError(''); setModal('edit'); }}>✏️</button>
                  <button className="btn btn-danger btn-sm" onClick={() => setDeleteTarget(a.id)}>🗑️</button>
                </td>
              </tr>
            ))}
            {assignments.length === 0 && <tr><td colSpan={6}><div className="empty-state"><p>Aucune affectation.</p></div></td></tr>}
          </tbody>
        </table>
      </div>

      {modal && (
        <Modal title={modal === 'edit' ? 'Modifier' : 'Ajouter Affectation'} onClose={() => setModal(null)}
          footer={<><button className="btn btn-outline" onClick={() => setModal(null)}>Annuler</button><button className="btn btn-primary" onClick={handleSave}>Enregistrer</button></>}>
          {error && <p style={{ color: 'var(--red-500)', marginBottom: 12, fontSize: 13 }}>{error}</p>}
          <div className="form-group"><label>Bus</label>
            <select className="form-control" value={form.busId} onChange={e => setForm({ ...form, busId: e.target.value })}>
              {buses.map(b => <option key={b.id} value={b.id}>{b.licensePlate} — {b.brand}</option>)}
            </select>
          </div>
          <div className="form-group"><label>Ligne</label>
            <select className="form-control" value={form.routeId} onChange={e => setForm({ ...form, routeId: e.target.value })}>
              {routes.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>
          </div>
          <div className="form-row">
            <div className="form-group"><label>Date début</label><input type="date" className="form-control" value={form.startDate?.substring(0, 10)} onChange={e => setForm({ ...form, startDate: e.target.value })} /></div>
            <div className="form-group"><label>Date fin</label><input type="date" className="form-control" value={form.endDate?.substring(0, 10)} onChange={e => setForm({ ...form, endDate: e.target.value })} /></div>
          </div>
          {modal === 'edit' && <div className="form-group"><label>Statut</label>
            <select className="form-control" value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
              <option value="ACTIVE">Active</option><option value="INACTIVE">Inactive</option><option value="COMPLETED">Terminée</option>
            </select>
          </div>}
        </Modal>
      )}

      {deleteTarget && <ConfirmDialog title="Supprimer cette affectation ?" message="L'affectation bus-ligne sera supprimée. Êtes-vous sûr ?" onConfirm={handleDeleteConfirm} onCancel={() => setDeleteTarget(null)} />}
    </>
  );
}
