import { useState, useEffect, useCallback } from 'react';
import { usersApi, driverProfilesApi } from '../api';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';

export default function DriversPage() {
  const [drivers, setDrivers] = useState([]);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ email: '', password: '', firstName: '', lastName: '', licenseNumber: '', hiringDate: '' });
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = useCallback(async () => {
    try { setDrivers(await driverProfilesApi.getAll()); } catch (e) { console.error(e); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const handleSave = async () => {
    try {
      setError('');
      if (modal === 'add') {
        const user = await usersApi.create({ email: form.email, password: form.password, firstName: form.firstName, lastName: form.lastName, role: 'DRIVER' });
        await driverProfilesApi.create({ userId: user.id, licenseNumber: form.licenseNumber, hiringDate: form.hiringDate });
      } else {
        await driverProfilesApi.update(form.userId, { licenseNumber: form.licenseNumber, hiringDate: form.hiringDate });
      }
      setModal(null);
      await load();
    } catch (e) { setError(e.message); }
  };

  const handleDeleteConfirm = async () => {
    try {
      await driverProfilesApi.delete(deleteTarget);
      await usersApi.delete(deleteTarget);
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
        <div><h2>Chauffeurs</h2><p>Gestion des profils chauffeurs.</p></div>
        <button className="btn btn-primary" onClick={() => { setForm({ email: '', password: '', firstName: '', lastName: '', licenseNumber: '', hiringDate: '' }); setError(''); setModal('add'); }}>+ Ajouter</button>
      </div>

      <div className="card">
        <table className="data-table">
          <thead><tr><th>Nom</th><th>Email</th><th>N° Permis</th><th>Date d'embauche</th><th>Actions</th></tr></thead>
          <tbody>
            {drivers.map(d => (
              <tr key={d.userId}>
                <td>{d.firstName} {d.lastName}</td><td>{d.email}</td><td>{d.licenseNumber}</td>
                <td>{new Date(d.hiringDate).toLocaleDateString('fr-FR')}</td>
                <td className="table-actions">
                  <button className="btn btn-outline btn-sm" onClick={() => { setForm(d); setError(''); setModal('edit'); }}>✏️</button>
                  <button className="btn btn-danger btn-sm" onClick={() => setDeleteTarget(d.userId)}>🗑️</button>
                </td>
              </tr>
            ))}
            {drivers.length === 0 && <tr><td colSpan={5}><div className="empty-state"><p>Aucun chauffeur.</p></div></td></tr>}
          </tbody>
        </table>
      </div>

      {modal && (
        <Modal title={modal === 'edit' ? 'Modifier Chauffeur' : 'Ajouter Chauffeur'} onClose={() => setModal(null)}
          footer={<><button className="btn btn-outline" onClick={() => setModal(null)}>Annuler</button><button className="btn btn-primary" onClick={handleSave}>Enregistrer</button></>}>
          {error && <p style={{ color: 'var(--red-500)', marginBottom: 12, fontSize: 13 }}>{error}</p>}
          {modal === 'add' && <>
            <div className="form-row">
              <div className="form-group"><label>Prénom</label><input className="form-control" value={form.firstName} onChange={e => setForm({ ...form, firstName: e.target.value })} /></div>
              <div className="form-group"><label>Nom</label><input className="form-control" value={form.lastName} onChange={e => setForm({ ...form, lastName: e.target.value })} /></div>
            </div>
            <div className="form-group"><label>Email</label><input className="form-control" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></div>
            <div className="form-group"><label>Mot de passe</label><input type="password" className="form-control" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} /></div>
          </>}
          <div className="form-group"><label>N° Permis</label><input className="form-control" value={form.licenseNumber} onChange={e => setForm({ ...form, licenseNumber: e.target.value })} /></div>
          <div className="form-group"><label>Date d'embauche</label><input type="date" className="form-control" value={form.hiringDate?.substring(0, 10)} onChange={e => setForm({ ...form, hiringDate: e.target.value })} /></div>
        </Modal>
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="Supprimer ce chauffeur ?"
          message="Le profil chauffeur et le compte utilisateur associé seront supprimés. Êtes-vous sûr ?"
          onConfirm={handleDeleteConfirm}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </>
  );
}
