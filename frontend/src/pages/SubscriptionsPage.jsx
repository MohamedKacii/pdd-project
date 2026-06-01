import { useState, useEffect, useCallback } from 'react';
import { subscriptionsApi, studentProfilesApi, affectationsApi } from '../api';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';

export default function SubscriptionsPage() {
  const [subs, setSubs] = useState([]);
  const [students, setStudents] = useState([]);
  const [affectations, setAffectations] = useState([]);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ studentId: '', affectationId: '', startDate: '', endDate: '' });
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [activeTab, setActiveTab] = useState('pending'); // 'pending' | 'all'
  const [actionMsg, setActionMsg] = useState('');

  const load = useCallback(async () => {
    try {
      const [s, st, aff] = await Promise.all([
        subscriptionsApi.getAll(),
        studentProfilesApi.getAll(),
        affectationsApi.getActive(),
      ]);
      setSubs(s); setStudents(st); setAffectations(Array.isArray(aff) ? aff : []);
    } catch (e) { console.error(e); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const today = new Date().toISOString().split('T')[0];
  const oneYearLater = new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().split('T')[0];

  const handleSave = async () => {
    try {
      setError('');
      if (!form.affectationId) { setError('Sélectionnez une affectation.'); return; }
      if (!form.studentId) { setError('Sélectionnez un étudiant.'); return; }
      const data = {
        studentId: parseInt(form.studentId),
        affectationId: parseInt(form.affectationId),
        startDate: form.startDate,
        endDate: form.endDate,
      };
      modal === 'edit'
        ? await subscriptionsApi.update(form.id, data)
        : await subscriptionsApi.create(data);
      setModal(null); await load();
    } catch (e) { setError(e.message); }
  };

  const handleToggle = async (sub) => {
    try { sub.isActive ? await subscriptionsApi.deactivate(sub.id) : await subscriptionsApi.activate(sub.id); await load(); }
    catch (e) { alert(e.message); }
  };

  const handleApprove = async (sub) => {
    try {
      await subscriptionsApi.approve(sub.id);
      setActionMsg(`✓ Abonnement de ${sub.studentName} approuvé.`);
      setTimeout(() => setActionMsg(''), 4000);
      await load();
    } catch (e) { alert(e.message); }
  };

  const handleReject = async (sub) => {
    try {
      await subscriptionsApi.reject(sub.id);
      setActionMsg(`✗ Abonnement de ${sub.studentName} rejeté.`);
      setTimeout(() => setActionMsg(''), 4000);
      await load();
    } catch (e) { alert(e.message); }
  };

  const handleDeleteConfirm = async () => {
    try { await subscriptionsApi.delete(deleteTarget); setDeleteTarget(null); await load(); }
    catch (e) { setDeleteTarget(null); alert(e.message); }
  };

  const pendingSubs = subs.filter(s => (s.status || '') === 'PENDING');
  const activeSubs = subs.filter(s => s.isActive || s.status === 'ACTIVE');
  const allDisplayed = activeTab === 'pending' ? pendingSubs : subs;

  const getStatusBadge = (sub) => {
    const status = sub.status || (sub.isActive ? 'ACTIVE' : 'INACTIVE');
    const map = {
      'PENDING': 'badge-yellow',
      'ACTIVE': 'badge-green',
      'REJECTED': 'badge-red',
      'INACTIVE': 'badge-gray',
    };
    const labels = {
      'PENDING': 'En attente',
      'ACTIVE': 'Actif',
      'REJECTED': 'Rejeté',
      'INACTIVE': 'Inactif',
    };
    return { cls: map[status] || 'badge-gray', label: labels[status] || status };
  };

  return (
    <>
      <div className="page-header">
        <div><h2>Abonnements</h2><p>Gestion des abonnements et demandes étudiants.</p></div>
        <button className="btn btn-primary" onClick={() => {
          const firstStudent = students[0];
          const firstAff = affectations[0];
          setForm({
            studentId: firstStudent?.userId || '',
            affectationId: firstAff?.id || '',
            startDate: today,
            endDate: oneYearLater,
          });
          setError('');
          setModal('add');
        }}>+ Ajouter</button>
      </div>

      {actionMsg && (
        <div style={{ marginBottom: 16, padding: '10px 16px', borderRadius: 10, background: actionMsg.startsWith('✓') ? 'var(--success-bg)' : 'var(--danger-bg)', color: actionMsg.startsWith('✓') ? 'var(--success)' : 'var(--danger)', fontSize: 13, fontWeight: 700 }}>
          {actionMsg}
        </div>
      )}

      <div className="stat-cards">
        <div className="stat-card"><div className="stat-card-label">Total</div><div className="stat-card-value">{subs.length}</div></div>
        <div className="stat-card"><div className="stat-card-label">Actifs</div><div className="stat-card-value">{activeSubs.length}</div></div>
        <div className="stat-card" style={{ cursor: 'pointer' }} onClick={() => setActiveTab('pending')}>
          <div className="stat-card-label">En attente</div>
          <div className="stat-card-value" style={{ color: pendingSubs.length > 0 ? 'var(--warning)' : undefined }}>
            {pendingSubs.length}
            {pendingSubs.length > 0 && <span style={{ fontSize: 14, marginLeft: 6 }}>⚡</span>}
          </div>
        </div>
        <div className="stat-card"><div className="stat-card-label">Inactifs</div><div className="stat-card-value">{subs.filter(s => !s.isActive && s.status !== 'ACTIVE').length}</div></div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        <button
          className={`btn btn-sm ${activeTab === 'pending' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setActiveTab('pending')}
        >
          ⏳ Demandes en attente {pendingSubs.length > 0 && `(${pendingSubs.length})`}
        </button>
        <button
          className={`btn btn-sm ${activeTab === 'all' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setActiveTab('all')}
        >
          Tous les abonnements
        </button>
      </div>

      <div className="card">
        {activeTab === 'pending' && pendingSubs.length === 0 && (
          <div className="empty-state" style={{ padding: 40 }}>
            <p>✅ Aucune demande en attente</p>
          </div>
        )}
        {allDisplayed.length > 0 && (
          <table className="data-table">
            <thead>
              <tr>
                <th>Étudiant</th><th>Ligne</th><th>Bus / Chauffeur</th><th>Début</th><th>Fin</th><th>Statut</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {allDisplayed.map(s => {
                const { cls, label } = getStatusBadge(s);
                const isPending = (s.status || '') === 'PENDING';
                return (
                  <tr key={s.id}>
                    <td style={{ fontWeight: 600 }}>{s.studentName}</td>
                    <td>
                      <span style={{ fontWeight: 700 }}>{s.routeCode}</span>
                      {s.routeName && <span style={{ color: 'var(--text2)', fontSize: 12 }}> — {s.routeName}</span>}
                    </td>
                    <td style={{ fontSize: 12, color: 'var(--text2)' }}>
                      {s.busLicensePlate && <div>🚌 {s.busLicensePlate}</div>}
                      {s.driverName && <div>👤 {s.driverName}</div>}
                    </td>
                    <td>{new Date(s.startDate).toLocaleDateString('fr-FR')}</td>
                    <td>{new Date(s.endDate).toLocaleDateString('fr-FR')}</td>
                    <td><span className={`badge ${cls}`}>{label}</span></td>
                    <td className="table-actions">
                      {isPending ? (
                        <>
                          <button className="btn btn-sm btn-success" onClick={() => handleApprove(s)}>✓ Approuver</button>
                          <button className="btn btn-sm btn-danger" onClick={() => handleReject(s)}>✗ Rejeter</button>
                        </>
                      ) : (
                        <button className={`btn btn-sm ${s.isActive ? 'btn-outline' : 'btn-success'}`} onClick={() => handleToggle(s)}>
                          {s.isActive ? 'Désactiver' : 'Activer'}
                        </button>
                      )}
                      <button className="btn btn-danger btn-sm" onClick={() => setDeleteTarget(s.id)}>🗑️</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {modal && (
        <Modal title={modal === 'edit' ? 'Modifier' : 'Ajouter Abonnement'} onClose={() => setModal(null)}
          footer={<><button className="btn btn-outline" onClick={() => setModal(null)}>Annuler</button><button className="btn btn-primary" onClick={handleSave}>Enregistrer</button></>}>
          {error && <p style={{ color: 'var(--red-500)', marginBottom: 12, fontSize: 13 }}>{error}</p>}
          <div className="form-group"><label>Étudiant</label>
            <select className="form-control" value={form.studentId} onChange={e => setForm({ ...form, studentId: e.target.value })}>
              <option value="">Sélectionner un étudiant...</option>
              {students.map(s => <option key={s.userId} value={s.userId}>{s.firstName} {s.lastName} ({s.studentNumber})</option>)}
            </select>
          </div>
          <div className="form-group"><label>Affectation (Ligne / Bus / Chauffeur)</label>
            <select className="form-control" value={form.affectationId} onChange={e => setForm({ ...form, affectationId: e.target.value })}>
              <option value="">Sélectionner une affectation...</option>
              {affectations.map(a => (
                <option key={a.id} value={a.id}>
                  {a.routeCode || a.routeName || `Route ${a.routeId}`} — Bus {a.busLicensePlate || a.busId} — {a.driverName || `Chauffeur ${a.driverId}`}
                </option>
              ))}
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
