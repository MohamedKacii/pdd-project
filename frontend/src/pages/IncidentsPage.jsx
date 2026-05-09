import { useState, useEffect, useCallback } from 'react';
import { incidentsApi, tripsApi, usersApi } from '../api';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';

const statusMap = { OUVERT: { label: 'Ouvert', badge: 'badge-red' }, EN_COURS: { label: 'En cours', badge: 'badge-orange' }, RESOLU: { label: 'Résolu', badge: 'badge-green' } };

export default function IncidentsPage() {
  const [incidents, setIncidents] = useState([]);
  const [trips, setTrips] = useState([]);
  const [users, setUsers] = useState([]);
  const [filter, setFilter] = useState('ALL');
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ tripId: '', reportedBy: '', category: '', description: '' });
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = useCallback(async () => {
    try {
      const [i, t, u] = await Promise.all([incidentsApi.getAll(), tripsApi.getAll(), usersApi.getAll()]);
      setIncidents(i); setTrips(t); setUsers(u);
    } catch (e) { console.error(e); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const filtered = filter === 'ALL' ? incidents : incidents.filter(i => i.status === filter);

  const handleSave = async () => {
    try {
      setError('');
      const data = { ...form, tripId: parseInt(form.tripId), reportedBy: parseInt(form.reportedBy) };
      modal === 'edit' ? await incidentsApi.update(form.id, data) : await incidentsApi.create(data);
      setModal(null); await load();
    } catch (e) { setError(e.message); }
  };

  const handleStatusChange = async (id, newStatus) => {
    try { await incidentsApi.updateStatus(id, newStatus); await load(); } catch (e) { alert(e.message); }
  };

  const handleDeleteConfirm = async () => {
    try { await incidentsApi.delete(deleteTarget); setDeleteTarget(null); await load(); }
    catch (e) { setDeleteTarget(null); alert(e.message); }
  };

  return (
    <>
      <div className="page-header">
        <div><h2>Incidents</h2><p>Suivi et résolution des incidents de transport.</p></div>
        <button className="btn btn-primary" onClick={() => { setForm({ tripId: trips[0]?.id || '', reportedBy: users[0]?.id || '', category: '', description: '' }); setError(''); setModal('add'); }}>+ Signaler</button>
      </div>

      <div className="stat-cards">
        <div className="stat-card alert"><div className="stat-card-label">Ouverts</div><div className="stat-card-value">{incidents.filter(i => i.status === 'OUVERT').length}</div></div>
        <div className="stat-card"><div className="stat-card-label">En cours</div><div className="stat-card-value">{incidents.filter(i => i.status === 'EN_COURS').length}</div></div>
        <div className="stat-card"><div className="stat-card-label">Résolus</div><div className="stat-card-value">{incidents.filter(i => i.status === 'RESOLU').length}</div></div>
      </div>

      <div className="filter-tabs">
        {['ALL', 'OUVERT', 'EN_COURS', 'RESOLU'].map(f => (
          <button key={f} className={`filter-tab ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
            {f === 'ALL' ? 'Tous' : statusMap[f]?.label || f}
          </button>
        ))}
      </div>

      <div className="card">
        <table className="data-table">
          <thead><tr><th>#</th><th>Catégorie</th><th>Description</th><th>Rapporteur</th><th>Statut</th><th>Actions</th></tr></thead>
          <tbody>
            {filtered.map(i => (
              <tr key={i.id}>
                <td>INC-{String(i.id).padStart(3, '0')}</td><td>{i.category}</td>
                <td style={{ maxWidth: 250, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{i.description}</td>
                <td>{i.reporterName}</td>
                <td><span className={`badge ${statusMap[i.status]?.badge || 'badge-gray'}`}>{statusMap[i.status]?.label || i.status}</span></td>
                <td className="table-actions">
                  {i.status === 'OUVERT' && <button className="btn btn-outline btn-sm" onClick={() => handleStatusChange(i.id, 'EN_COURS')}>▶ Traiter</button>}
                  {i.status === 'EN_COURS' && <button className="btn btn-success btn-sm" onClick={() => handleStatusChange(i.id, 'RESOLU')}>✓ Résoudre</button>}
                  <button className="btn btn-danger btn-sm" onClick={() => setDeleteTarget(i.id)}>🗑️</button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && <tr><td colSpan={6}><div className="empty-state"><p>Aucun incident.</p></div></td></tr>}
          </tbody>
        </table>
      </div>

      {modal && (
        <Modal title="Signaler un Incident" onClose={() => setModal(null)}
          footer={<><button className="btn btn-outline" onClick={() => setModal(null)}>Annuler</button><button className="btn btn-primary" onClick={handleSave}>Signaler</button></>}>
          {error && <p style={{ color: 'var(--red-500)', marginBottom: 12, fontSize: 13 }}>{error}</p>}
          <div className="form-group"><label>Trajet</label>
            <select className="form-control" value={form.tripId} onChange={e => setForm({ ...form, tripId: e.target.value })}>
              {trips.map(t => <option key={t.id} value={t.id}>{t.routeName} — {new Date(t.tripDate).toLocaleDateString('fr-FR')}</option>)}
            </select>
          </div>
          <div className="form-group"><label>Rapporté par</label>
            <select className="form-control" value={form.reportedBy} onChange={e => setForm({ ...form, reportedBy: e.target.value })}>
              {users.map(u => <option key={u.id} value={u.id}>{u.firstName} {u.lastName}</option>)}
            </select>
          </div>
          <div className="form-group"><label>Catégorie</label><input className="form-control" placeholder="ex: Panne, Retard, Sécurité..." value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} /></div>
          <div className="form-group"><label>Description</label><textarea className="form-control" rows={3} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></div>
        </Modal>
      )}

      {deleteTarget && <ConfirmDialog title="Supprimer cet incident ?" message="Êtes-vous sûr de vouloir supprimer cet incident du registre ?" onConfirm={handleDeleteConfirm} onCancel={() => setDeleteTarget(null)} />}
    </>
  );
}
