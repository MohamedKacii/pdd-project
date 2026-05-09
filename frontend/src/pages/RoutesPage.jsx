import { useState, useEffect, useCallback } from 'react';
import { routesApi } from '../api';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';

const empty = { code: '', name: '', departurePoint: '', arrivalPoint: '' };

export default function RoutesPage() {
  const [routes, setRoutes] = useState([]);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = useCallback(async () => { try { setRoutes(await routesApi.getAll()); } catch (e) { console.error(e); } }, []);
  useEffect(() => { load(); }, [load]);

  const handleSave = async () => {
    try { setError(''); modal === 'edit' ? await routesApi.update(form.id, form) : await routesApi.create(form); setModal(null); await load(); }
    catch (e) { setError(e.message); }
  };

  const handleDeleteConfirm = async () => {
    try { await routesApi.delete(deleteTarget); setDeleteTarget(null); await load(); }
    catch (e) { setDeleteTarget(null); alert(e.message); }
  };

  return (
    <>
      <div className="page-header">
        <div><h2>Lignes de Transport</h2><p>Gérez les itinéraires de la flotte.</p></div>
        <button className="btn btn-primary" onClick={() => { setForm(empty); setError(''); setModal('add'); }}>+ Ajouter</button>
      </div>

      <div className="stat-cards">
        <div className="stat-card"><div className="stat-card-label">Total Lignes</div><div className="stat-card-value">{routes.length}</div></div>
        <div className="stat-card"><div className="stat-card-label">Total Arrêts</div><div className="stat-card-value">{routes.reduce((s, r) => s + r.stopCount, 0)}</div></div>
        <div className="stat-card"><div className="stat-card-label">Abonnés Actifs</div><div className="stat-card-value">{routes.reduce((s, r) => s + r.activeSubscriptionCount, 0)}</div></div>
      </div>

      <div className="card">
        <table className="data-table">
          <thead><tr><th>Code</th><th>Nom</th><th>Départ</th><th>Arrivée</th><th>Arrêts</th><th>Abonnés</th><th>Actions</th></tr></thead>
          <tbody>
            {routes.map(r => (
              <tr key={r.id}>
                <td><span className="badge badge-blue">{r.code}</span></td><td>{r.name}</td><td>{r.departurePoint}</td><td>{r.arrivalPoint}</td>
                <td>{r.stopCount}</td><td>{r.activeSubscriptionCount}</td>
                <td className="table-actions">
                  <button className="btn btn-outline btn-sm" onClick={() => { setForm(r); setError(''); setModal('edit'); }}>✏️</button>
                  <button className="btn btn-danger btn-sm" onClick={() => setDeleteTarget(r.id)}>🗑️</button>
                </td>
              </tr>
            ))}
            {routes.length === 0 && <tr><td colSpan={7}><div className="empty-state"><p>Aucune ligne.</p></div></td></tr>}
          </tbody>
        </table>
      </div>

      {modal && (
        <Modal title={modal === 'edit' ? 'Modifier Ligne' : 'Ajouter Ligne'} onClose={() => setModal(null)}
          footer={<><button className="btn btn-outline" onClick={() => setModal(null)}>Annuler</button><button className="btn btn-primary" onClick={handleSave}>Enregistrer</button></>}>
          {error && <p style={{ color: 'var(--red-500)', marginBottom: 12, fontSize: 13 }}>{error}</p>}
          <div className="form-row">
            <div className="form-group"><label>Code</label><input className="form-control" value={form.code} onChange={e => setForm({ ...form, code: e.target.value })} /></div>
            <div className="form-group"><label>Nom</label><input className="form-control" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label>Point de départ</label><input className="form-control" value={form.departurePoint} onChange={e => setForm({ ...form, departurePoint: e.target.value })} /></div>
            <div className="form-group"><label>Point d'arrivée</label><input className="form-control" value={form.arrivalPoint} onChange={e => setForm({ ...form, arrivalPoint: e.target.value })} /></div>
          </div>
        </Modal>
      )}

      {deleteTarget && <ConfirmDialog title="Supprimer cette ligne ?" message="Tous les arrêts et abonnements associés seront affectés. Êtes-vous sûr ?" onConfirm={handleDeleteConfirm} onCancel={() => setDeleteTarget(null)} />}
    </>
  );
}
