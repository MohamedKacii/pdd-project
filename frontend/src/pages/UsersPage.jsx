import { useState, useEffect, useCallback } from 'react';
import { usersApi } from '../api';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';

const empty = { email: '', password: '', firstName: '', lastName: '', role: 'STUDENT' };

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [filter, setFilter] = useState('ALL');
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = useCallback(async () => { try { setUsers(await usersApi.getAll()); } catch (e) { console.error(e); } }, []);
  useEffect(() => { load(); }, [load]);

  const filtered = filter === 'ALL' ? users : users.filter(u => u.role === filter);

  const handleSave = async () => {
    try { setError(''); modal === 'edit' ? await usersApi.update(form.id, form) : await usersApi.create(form); setModal(null); await load(); }
    catch (e) { setError(e.message); }
  };

  const handleDeleteConfirm = async () => {
    try { await usersApi.delete(deleteTarget); setDeleteTarget(null); await load(); }
    catch (e) { setDeleteTarget(null); alert(e.message); }
  };

  const roleBadge = { STUDENT: 'badge-blue', DRIVER: 'badge-green', ADMIN: 'badge-orange' };

  return (
    <>
      <div className="page-header">
        <div><h2>Utilisateurs</h2><p>Gestion des comptes utilisateurs.</p></div>
        <button className="btn btn-primary" onClick={() => { setForm(empty); setError(''); setModal('add'); }}>+ Ajouter</button>
      </div>

      <div className="stat-cards">
        <div className="stat-card"><div className="stat-card-label">Total</div><div className="stat-card-value">{users.length}</div></div>
        <div className="stat-card"><div className="stat-card-label">Étudiants</div><div className="stat-card-value">{users.filter(u => u.role === 'STUDENT').length}</div></div>
        <div className="stat-card"><div className="stat-card-label">Chauffeurs</div><div className="stat-card-value">{users.filter(u => u.role === 'DRIVER').length}</div></div>
        <div className="stat-card"><div className="stat-card-label">Admins</div><div className="stat-card-value">{users.filter(u => u.role === 'ADMIN').length}</div></div>
      </div>

      <div className="filter-tabs">
        {['ALL', 'STUDENT', 'DRIVER', 'ADMIN'].map(f => (
          <button key={f} className={`filter-tab ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
            {f === 'ALL' ? 'Tous' : f === 'STUDENT' ? 'Étudiants' : f === 'DRIVER' ? 'Chauffeurs' : 'Admins'}
          </button>
        ))}
      </div>

      <div className="card">
        <table className="data-table">
          <thead><tr><th>Nom</th><th>Email</th><th>Rôle</th><th>Actions</th></tr></thead>
          <tbody>
            {filtered.map(u => (
              <tr key={u.id}>
                <td>{u.firstName} {u.lastName}</td><td>{u.email}</td>
                <td><span className={`badge ${roleBadge[u.role] || 'badge-gray'}`}>{u.role}</span></td>
                <td className="table-actions">
                  <button className="btn btn-outline btn-sm" onClick={() => { setForm(u); setError(''); setModal('edit'); }}>✏️</button>
                  <button className="btn btn-danger btn-sm" onClick={() => setDeleteTarget(u.id)}>🗑️</button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && <tr><td colSpan={4}><div className="empty-state"><p>Aucun utilisateur.</p></div></td></tr>}
          </tbody>
        </table>
      </div>

      {modal && (
        <Modal title={modal === 'edit' ? 'Modifier Utilisateur' : 'Ajouter Utilisateur'} onClose={() => setModal(null)}
          footer={<><button className="btn btn-outline" onClick={() => setModal(null)}>Annuler</button><button className="btn btn-primary" onClick={handleSave}>Enregistrer</button></>}>
          {error && <p style={{ color: 'var(--red-500)', marginBottom: 12, fontSize: 13 }}>{error}</p>}
          <div className="form-row">
            <div className="form-group"><label>Prénom</label><input className="form-control" value={form.firstName} onChange={e => setForm({ ...form, firstName: e.target.value })} /></div>
            <div className="form-group"><label>Nom</label><input className="form-control" value={form.lastName} onChange={e => setForm({ ...form, lastName: e.target.value })} /></div>
          </div>
          <div className="form-group"><label>Email</label><input className="form-control" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></div>
          <div className="form-group"><label>Mot de passe</label><input type="password" className="form-control" value={form.password || ''} onChange={e => setForm({ ...form, password: e.target.value })} /></div>
          <div className="form-group"><label>Rôle</label>
            <select className="form-control" value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
              <option value="STUDENT">Étudiant</option><option value="DRIVER">Chauffeur</option><option value="ADMIN">Admin</option>
            </select>
          </div>
        </Modal>
      )}

      {deleteTarget && <ConfirmDialog title="Supprimer cet utilisateur ?" message="Le compte et toutes les données associées seront supprimés. Êtes-vous sûr ?" onConfirm={handleDeleteConfirm} onCancel={() => setDeleteTarget(null)} />}
    </>
  );
}
