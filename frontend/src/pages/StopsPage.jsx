import { useState, useEffect, useCallback } from 'react';
import { stopsApi } from '../api';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';

export default function StopsPage() {
  const [stops, setStops] = useState([]);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ name: '', location: '' });
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = useCallback(async () => { try { setStops(await stopsApi.getAll()); } catch (e) { console.error(e); } }, []);
  useEffect(() => { load(); }, [load]);

  const handleSave = async () => {
    try { setError(''); modal === 'edit' ? await stopsApi.update(form.id, form) : await stopsApi.create(form); setModal(null); await load(); }
    catch (e) { setError(e.message); }
  };

  const handleDeleteConfirm = async () => {
    try { await stopsApi.delete(deleteTarget); setDeleteTarget(null); await load(); }
    catch (e) { setDeleteTarget(null); alert(e.message); }
  };

  return (
    <>
      <div className="page-header">
        <div><h2>Stations / Arrêts</h2><p>Gérez les points d'arrêt du réseau.</p></div>
        <button className="btn btn-primary" onClick={() => { setForm({ name: '', location: '' }); setError(''); setModal('add'); }}>+ Ajouter</button>
      </div>

      <div className="card">
        <table className="data-table">
          <thead><tr><th>Nom</th><th>Localisation</th><th>Actions</th></tr></thead>
          <tbody>
            {stops.map(s => (
              <tr key={s.id}>
                <td>{s.name}</td><td>{s.location}</td>
                <td className="table-actions">
                  <button className="btn btn-outline btn-sm" onClick={() => { setForm(s); setError(''); setModal('edit'); }}>✏️</button>
                  <button className="btn btn-danger btn-sm" onClick={() => setDeleteTarget(s.id)}>🗑️</button>
                </td>
              </tr>
            ))}
            {stops.length === 0 && <tr><td colSpan={3}><div className="empty-state"><p>Aucune station.</p></div></td></tr>}
          </tbody>
        </table>
      </div>

      {modal && (
        <Modal title={modal === 'edit' ? 'Modifier Station' : 'Ajouter Station'} onClose={() => setModal(null)}
          footer={<><button className="btn btn-outline" onClick={() => setModal(null)}>Annuler</button><button className="btn btn-primary" onClick={handleSave}>Enregistrer</button></>}>
          {error && <p style={{ color: 'var(--red-500)', marginBottom: 12, fontSize: 13 }}>{error}</p>}
          <div className="form-group"><label>Nom</label><input className="form-control" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></div>
          <div className="form-group"><label>Localisation</label><input className="form-control" value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} /></div>
        </Modal>
      )}

      {deleteTarget && <ConfirmDialog title="Supprimer cette station ?" message="Êtes-vous sûr de vouloir supprimer cette station ? Cette action est irréversible." onConfirm={handleDeleteConfirm} onCancel={() => setDeleteTarget(null)} />}
    </>
  );
}
