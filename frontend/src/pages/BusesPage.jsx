import { useState, useEffect, useCallback } from 'react';
import { busesApi } from '../api';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';

const emptyBus = { licensePlate: '', brand: '', maxCapacity: 50, status: 'EN_SERVICE' };

export default function BusesPage() {
  const [buses, setBuses] = useState([]);
  const [filter, setFilter] = useState('ALL');
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(emptyBus);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = useCallback(async () => {
    try { setBuses(await busesApi.getAll()); } catch (e) { console.error(e); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = filter === 'ALL' ? buses : buses.filter(b => b.status === filter);

  const handleSave = async () => {
    try {
      setError('');
      if (modal === 'edit') await busesApi.update(form.id, form);
      else await busesApi.create(form);
      setModal(null);
      await load();
    } catch (e) { setError(e.message); }
  };

  const handleDeleteConfirm = async () => {
    try {
      await busesApi.delete(deleteTarget);
      setDeleteTarget(null);
      await load();
    } catch (e) {
      setDeleteTarget(null);
      alert(e.message);
    }
  };

  return (
    <>
      <div className="page-header">
        <div><h2>Gestion des Bus</h2><p>Gérez la flotte de véhicules de transport.</p></div>
        <div className="page-header-actions">
          <button className="btn btn-primary" onClick={() => { setForm(emptyBus); setError(''); setModal('add'); }}>+ Ajouter un Bus</button>
        </div>
      </div>

      <div className="stat-cards">
        <div className="stat-card"><div className="stat-card-label">Total</div><div className="stat-card-value">{buses.length}</div></div>
        <div className="stat-card"><div className="stat-card-label">En Service</div><div className="stat-card-value">{buses.filter(b => b.status === 'EN_SERVICE').length}</div></div>
        <div className="stat-card"><div className="stat-card-label">Hors Service</div><div className="stat-card-value">{buses.filter(b => b.status === 'HORS_SERVICE').length}</div></div>
      </div>

      <div className="filter-tabs">
        {['ALL', 'EN_SERVICE', 'HORS_SERVICE'].map(f => (
          <button key={f} className={`filter-tab ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
            {f === 'ALL' ? 'Tous' : f === 'EN_SERVICE' ? 'En service' : 'Hors service'}
          </button>
        ))}
      </div>

      <div className="card">
        <table className="data-table">
          <thead><tr><th>Immatriculation</th><th>Marque</th><th>Capacité</th><th>Statut</th><th>Affectation</th><th>Actions</th></tr></thead>
          <tbody>
            {filtered.map(b => (
              <tr key={b.id}>
                <td>{b.licensePlate}</td>
                <td>{b.brand}</td>
                <td>{b.maxCapacity} places</td>
                <td><span className={`badge ${b.status === 'EN_SERVICE' ? 'badge-green' : 'badge-red'}`}>{b.status === 'EN_SERVICE' ? 'En service' : 'Hors service'}</span></td>
                <td>{b.currentAssignment ? b.currentAssignment.routeName : <span style={{ color: 'var(--gray-400)' }}>Non affecté</span>}</td>
                <td className="table-actions">
                  <button className="btn btn-outline btn-sm" onClick={() => { setForm(b); setError(''); setModal('edit'); }}>✏️</button>
                  <button className="btn btn-danger btn-sm" onClick={() => setDeleteTarget(b.id)}>🗑️</button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && <tr><td colSpan={6}><div className="empty-state"><p>Aucun bus trouvé.</p></div></td></tr>}
          </tbody>
        </table>
      </div>

      {modal && (
        <Modal title={modal === 'edit' ? 'Modifier le Bus' : 'Ajouter un Bus'} onClose={() => setModal(null)}
          footer={<><button className="btn btn-outline" onClick={() => setModal(null)}>Annuler</button><button className="btn btn-primary" onClick={handleSave}>Enregistrer</button></>}>
          {error && <p style={{ color: 'var(--red-500)', marginBottom: 12, fontSize: 13 }}>{error}</p>}
          <div className="form-group"><label>Immatriculation</label><input className="form-control" value={form.licensePlate} onChange={e => setForm({ ...form, licensePlate: e.target.value })} /></div>
          <div className="form-row">
            <div className="form-group"><label>Marque</label><input className="form-control" value={form.brand} onChange={e => setForm({ ...form, brand: e.target.value })} /></div>
            <div className="form-group"><label>Capacité max</label><input type="number" className="form-control" value={form.maxCapacity} onChange={e => setForm({ ...form, maxCapacity: parseInt(e.target.value) || 0 })} /></div>
          </div>
          <div className="form-group"><label>Statut</label>
            <select className="form-control" value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
              <option value="EN_SERVICE">En service</option><option value="HORS_SERVICE">Hors service</option>
            </select>
          </div>
        </Modal>
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="Supprimer ce bus ?"
          message="Cette action supprimera définitivement ce bus du système. Êtes-vous sûr de vouloir continuer ?"
          onConfirm={handleDeleteConfirm}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </>
  );
}
