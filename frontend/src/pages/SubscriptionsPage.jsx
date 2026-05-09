import { useState, useEffect, useCallback } from 'react';
import { subscriptionsApi, studentProfilesApi, routesApi } from '../api';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';

export default function SubscriptionsPage() {
  const [subs, setSubs] = useState([]);
  const [students, setStudents] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ studentId: '', routeId: '', startDate: '', endDate: '' });
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = useCallback(async () => {
    try {
      const [s, st, r] = await Promise.all([subscriptionsApi.getAll(), studentProfilesApi.getAll(), routesApi.getAll()]);
      setSubs(s); setStudents(st); setRoutes(r);
    } catch (e) { console.error(e); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const handleSave = async () => {
    try {
      setError('');
      const data = { ...form, studentId: parseInt(form.studentId), routeId: parseInt(form.routeId) };
      modal === 'edit' ? await subscriptionsApi.update(form.id, data) : await subscriptionsApi.create(data);
      setModal(null); await load();
    } catch (e) { setError(e.message); }
  };

  const handleToggle = async (sub) => {
    try { sub.isActive ? await subscriptionsApi.deactivate(sub.id) : await subscriptionsApi.activate(sub.id); await load(); }
    catch (e) { alert(e.message); }
  };

  const handleDeleteConfirm = async () => {
    try { await subscriptionsApi.delete(deleteTarget); setDeleteTarget(null); await load(); }
    catch (e) { setDeleteTarget(null); alert(e.message); }
  };

  return (
    <>
      <div className="page-header">
        <div><h2>Abonnements</h2><p>Gestion des abonnements étudiants aux lignes.</p></div>
        <button className="btn btn-primary" onClick={() => { setForm({ studentId: students[0]?.userId || '', routeId: routes[0]?.id || '', startDate: '', endDate: '' }); setError(''); setModal('add'); }}>+ Ajouter</button>
      </div>

      <div className="stat-cards">
        <div className="stat-card"><div className="stat-card-label">Total</div><div className="stat-card-value">{subs.length}</div></div>
        <div className="stat-card"><div className="stat-card-label">Actifs</div><div className="stat-card-value">{subs.filter(s => s.isActive).length}</div></div>
        <div className="stat-card"><div className="stat-card-label">Expirés</div><div className="stat-card-value">{subs.filter(s => !s.isActive).length}</div></div>
      </div>

      <div className="card">
        <table className="data-table">
          <thead><tr><th>Étudiant</th><th>Ligne</th><th>Début</th><th>Fin</th><th>Statut</th><th>Actions</th></tr></thead>
          <tbody>
            {subs.map(s => (
              <tr key={s.id}>
                <td>{s.studentName}</td><td>{s.routeName}</td>
                <td>{new Date(s.startDate).toLocaleDateString('fr-FR')}</td><td>{new Date(s.endDate).toLocaleDateString('fr-FR')}</td>
                <td><span className={`badge ${s.isActive ? 'badge-green' : 'badge-gray'}`}>{s.isActive ? 'Actif' : 'Inactif'}</span></td>
                <td className="table-actions">
                  <button className={`btn btn-sm ${s.isActive ? 'btn-outline' : 'btn-success'}`} onClick={() => handleToggle(s)}>{s.isActive ? 'Désactiver' : 'Activer'}</button>
                  <button className="btn btn-danger btn-sm" onClick={() => setDeleteTarget(s.id)}>🗑️</button>
                </td>
              </tr>
            ))}
            {subs.length === 0 && <tr><td colSpan={6}><div className="empty-state"><p>Aucun abonnement.</p></div></td></tr>}
          </tbody>
        </table>
      </div>

      {modal && (
        <Modal title={modal === 'edit' ? 'Modifier' : 'Ajouter Abonnement'} onClose={() => setModal(null)}
          footer={<><button className="btn btn-outline" onClick={() => setModal(null)}>Annuler</button><button className="btn btn-primary" onClick={handleSave}>Enregistrer</button></>}>
          {error && <p style={{ color: 'var(--red-500)', marginBottom: 12, fontSize: 13 }}>{error}</p>}
          <div className="form-group"><label>Étudiant</label>
            <select className="form-control" value={form.studentId} onChange={e => setForm({ ...form, studentId: e.target.value })}>
              {students.map(s => <option key={s.userId} value={s.userId}>{s.firstName} {s.lastName} ({s.studentNumber})</option>)}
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
        </Modal>
      )}

      {deleteTarget && <ConfirmDialog title="Supprimer cet abonnement ?" message="L'abonnement sera définitivement supprimé. Êtes-vous sûr ?" onConfirm={handleDeleteConfirm} onCancel={() => setDeleteTarget(null)} />}
    </>
  );
}
