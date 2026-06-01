import { useState, useEffect, useCallback } from 'react';
import { affectationsApi, busesApi, driverProfilesApi, routesApi, schedulesApi } from '../api';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';

const emptyForm = {
  busId: '', driverId: '', routeId: '', scheduleId: '',
  startDate: '', endDate: '', archiveReason: "Mise à jour de l'affectation",
};

export default function AssignmentsPage() {
  const [tab, setTab] = useState('active'); // 'active' | 'history'
  const [active, setActive] = useState([]);
  const [history, setHistory] = useState([]);
  const [buses, setBuses] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [schedules, setSchedules] = useState([]);

  const [modal, setModal] = useState(null); // null | 'add' | 'edit' | 'archive'
  const [form, setForm] = useState(emptyForm);
  const [archiveTarget, setArchiveTarget] = useState(null);
  const [archiveReason, setArchiveReason] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    try {
      const [a, h, b, d, r, s] = await Promise.all([
        affectationsApi.getActive(),
        affectationsApi.getHistory(),
        busesApi.getAll(),
        driverProfilesApi.getAll(),
        routesApi.getAll(),
        schedulesApi.getAll(),
      ]);
      setActive(a); setHistory(h);
      setBuses(b); setDrivers(d); setRoutes(r); setSchedules(s);
    } catch (e) { console.error(e); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const openAdd = () => {
    setForm({
      ...emptyForm,
      busId: buses[0]?.id || '',
      driverId: drivers[0]?.userId || '',
      routeId: routes[0]?.id || '',
      scheduleId: schedules[0]?.id || '',
      startDate: new Date().toISOString().substring(0, 10),
    });
    setError('');
    setModal('add');
  };

  const openEdit = (a) => {
    setForm({
      id: a.id,
      busId: a.busId,
      driverId: a.driverId,
      routeId: a.routeId,
      scheduleId: a.scheduleId,
      startDate: a.startDate?.substring(0, 10) || '',
      endDate: a.endDate?.substring(0, 10) || '',
      archiveReason: "Mise à jour de l'affectation",
    });
    setError('');
    setModal('edit');
  };

  const handleSave = async () => {
    try {
      setLoading(true); setError('');
      const data = {
        busId: parseInt(form.busId),
        driverId: parseInt(form.driverId),
        routeId: parseInt(form.routeId),
        scheduleId: parseInt(form.scheduleId),
        startDate: form.startDate,
        endDate: form.endDate || null,
        archiveReason: form.archiveReason,
      };
      if (modal === 'edit') {
        await affectationsApi.update(form.id, data);
      } else {
        await affectationsApi.create(data);
      }
      setModal(null); await load();
    } catch (e) { setError(e.message || 'Erreur lors de la sauvegarde.'); }
    finally { setLoading(false); }
  };

  const handleArchive = async () => {
    try {
      await affectationsApi.archive(archiveTarget, archiveReason || 'Archivé manuellement');
      setArchiveTarget(null); setArchiveReason('');
      await load();
    } catch (e) { alert(e.message); }
  };

  const handleDelete = async () => {
    try {
      await affectationsApi.delete(deleteTarget);
      setDeleteTarget(null); await load();
    } catch (e) { setDeleteTarget(null); alert(e.message || 'Impossible de supprimer cette affectation.'); }
  };

  const fmtDate = (d) => d ? new Date(d).toLocaleDateString('fr-FR') : '—';
  const fmtTime = (t) => t ? t.substring(0, 5) : '—';

  const driverName = (d) => d?.user
    ? `${d.user.firstName} ${d.user.lastName}`
    : `Chauffeur #${d?.userId}`;

  const scheduleSummary = (s) => s
    ? `${s.dayOfWeek} · ${fmtTime(s.departureTime)} → ${fmtTime(s.arrivalTime)}`
    : '—';

  const rows = tab === 'active' ? active : history;

  return (
    <>
      {/* ── Header ── */}
      <div className="page-header">
        <div>
          <h2>Affectations</h2>
          <p>Gestion des affectations bus · chauffeur · ligne · horaire.</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>+ Nouvelle affectation</button>
      </div>

      {/* ── Stats ── */}
      <div className="stat-cards">
        <div className="stat-card">
          <div className="stat-card-label">Actives</div>
          <div className="stat-card-value">{active.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-label">Archivées</div>
          <div className="stat-card-value">{history.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-label">Bus engagés</div>
          <div className="stat-card-value">{new Set(active.map(a => a.busId)).size}</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-label">Chauffeurs</div>
          <div className="stat-card-value">{new Set(active.map(a => a.driverId)).size}</div>
        </div>
      </div>

      {/* ── Tabs ── */}
      <div className="card" style={{ padding: 0 }}>
        <div style={{ display: 'flex', borderBottom: '1px solid var(--border)', padding: '0 24px' }}>
          {[['active', 'Actives'], ['history', 'Historique']].map(([key, label]) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              style={{
                padding: '14px 20px',
                border: 'none',
                background: 'none',
                cursor: 'pointer',
                fontWeight: tab === key ? 700 : 400,
                color: tab === key ? 'var(--primary)' : 'var(--text-muted)',
                borderBottom: tab === key ? '2px solid var(--primary)' : '2px solid transparent',
                fontSize: 14,
                transition: 'all 0.2s',
              }}
            >
              {label}
              <span style={{
                marginLeft: 8, fontSize: 11, fontWeight: 600,
                background: tab === key ? 'var(--primary-light, #e8f0fe)' : 'var(--bg-subtle, #f3f4f6)',
                color: tab === key ? 'var(--primary)' : 'var(--text-muted)',
                padding: '2px 7px', borderRadius: 10,
              }}>
                {key === 'active' ? active.length : history.length}
              </span>
            </button>
          ))}
        </div>

        {/* ── Table ── */}
        <table className="data-table">
          <thead>
            <tr>
              <th>Bus</th>
              <th>Chauffeur</th>
              <th>Ligne</th>
              <th>Horaire</th>
              <th>Début</th>
              <th>Fin</th>
              {tab === 'history' && <th>Raison d'archivage</th>}
              {tab === 'history' && <th>Archivé le</th>}
              {tab === 'active' && <th>Trajets</th>}
              {tab === 'active' && <th>Abonnés</th>}
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(a => (
              <tr key={a.id}>
                <td>
                  <div style={{ fontWeight: 600 }}>{a.busLicensePlate}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{a.busBrand}</div>
                </td>
                <td>
                  <div style={{ fontWeight: 600 }}>{a.driverName}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{a.driverLicense}</div>
                </td>
                <td>
                  <div style={{ fontWeight: 600 }}>{a.routeName}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{a.routeCode}</div>
                </td>
                <td style={{ fontSize: 13 }}>
                  <div>{a.scheduleDayOfWeek}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: 11 }}>
                    {fmtTime(a.departureTime)} → {fmtTime(a.arrivalTime)}
                  </div>
                </td>
                <td>{fmtDate(a.startDate)}</td>
                <td>{fmtDate(a.endDate)}</td>
                {tab === 'history' && (
                  <td style={{ fontSize: 12, color: 'var(--text-muted)', maxWidth: 160 }}>
                    {a.archiveReason || '—'}
                  </td>
                )}
                {tab === 'history' && <td>{fmtDate(a.archivedAt)}</td>}
                {tab === 'active' && (
                  <td><span className="badge badge-blue">{a.tripCount}</span></td>
                )}
                {tab === 'active' && (
                  <td><span className="badge badge-green">{a.subscriptionCount}</span></td>
                )}
                <td className="table-actions">
                  {tab === 'active' && (
                    <>
                      <button
                        className="btn btn-outline btn-sm"
                        title="Modifier (archive l'actuelle, crée une nouvelle)"
                        onClick={() => openEdit(a)}
                      >✏️</button>
                      <button
                        className="btn btn-warning btn-sm"
                        title="Archiver manuellement"
                        onClick={() => { setArchiveTarget(a.id); setArchiveReason(''); }}
                        style={{ background: 'var(--orange-100, #fff7ed)', color: 'var(--orange-600, #ea580c)', border: '1px solid var(--orange-200, #fed7aa)' }}
                      >📦</button>
                    </>
                  )}
                  {tab === 'history' && (
                    <button
                      className="btn btn-danger btn-sm"
                      title="Supprimer définitivement"
                      onClick={() => setDeleteTarget(a.id)}
                    >🗑️</button>
                  )}
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={tab === 'active' ? 9 : 9}>
                  <div className="empty-state">
                    <p>{tab === 'active' ? 'Aucune affectation active.' : 'Aucun historique d\'affectation.'}</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* ── Add / Edit Modal ── */}
      {modal && (
        <Modal
          title={modal === 'edit' ? 'Modifier l\'affectation' : 'Nouvelle affectation'}
          onClose={() => setModal(null)}
          footer={
            <>
              <button className="btn btn-outline" onClick={() => setModal(null)}>Annuler</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={loading}>
                {loading ? 'Enregistrement…' : modal === 'edit' ? 'Mettre à jour' : 'Créer'}
              </button>
            </>
          }
        >
          {error && <p style={{ color: 'var(--red-500)', marginBottom: 12, fontSize: 13 }}>{error}</p>}

          {modal === 'edit' && (
            <div style={{ background: 'var(--orange-50, #fff7ed)', border: '1px solid var(--orange-200, #fed7aa)', borderRadius: 8, padding: '10px 14px', marginBottom: 16, fontSize: 13, color: 'var(--orange-700, #c2410c)' }}>
              ⚠️ La modification <strong>archivera</strong> l'affectation actuelle et en créera une nouvelle.
            </div>
          )}

          <div className="form-row">
            <div className="form-group">
              <label>Bus</label>
              <select className="form-control" value={form.busId} onChange={e => setForm({ ...form, busId: e.target.value })}>
                <option value="">— Choisir un bus —</option>
                {buses.map(b => (
                  <option key={b.id} value={b.id}>{b.licensePlate} · {b.brand}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Chauffeur</label>
              <select className="form-control" value={form.driverId} onChange={e => setForm({ ...form, driverId: e.target.value })}>
                <option value="">— Choisir un chauffeur —</option>
                {drivers.map(d => (
                  <option key={d.userId} value={d.userId}>
                    {d.firstName} {d.lastName} · {d.licenseNumber}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Ligne</label>
              <select className="form-control" value={form.routeId} onChange={e => setForm({ ...form, routeId: e.target.value })}>
                <option value="">— Choisir une ligne —</option>
                {routes.map(r => (
                  <option key={r.id} value={r.id}>{r.code} · {r.name}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Horaire</label>
              <select className="form-control" value={form.scheduleId} onChange={e => setForm({ ...form, scheduleId: e.target.value })}>
                <option value="">— Choisir un horaire —</option>
                {schedules.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.dayOfWeek} · {s.departureTime?.substring(0, 5)} → {s.arrivalTime?.substring(0, 5)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Date de début</label>
              <input type="date" className="form-control"
                value={form.startDate}
                onChange={e => setForm({ ...form, startDate: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Date de fin <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(optionnel)</span></label>
              <input type="date" className="form-control"
                value={form.endDate}
                onChange={e => setForm({ ...form, endDate: e.target.value })} />
            </div>
          </div>

          {modal === 'edit' && (
            <div className="form-group">
              <label>Raison de la modification</label>
              <input type="text" className="form-control"
                placeholder="Ex: Changement de chauffeur, panne bus…"
                value={form.archiveReason}
                onChange={e => setForm({ ...form, archiveReason: e.target.value })} />
            </div>
          )}
        </Modal>
      )}

      {/* ── Archive confirm ── */}
      {archiveTarget !== null && (
        <Modal
          title="Archiver l'affectation"
          onClose={() => setArchiveTarget(null)}
          footer={
            <>
              <button className="btn btn-outline" onClick={() => setArchiveTarget(null)}>Annuler</button>
              <button className="btn btn-primary" onClick={handleArchive}>Archiver</button>
            </>
          }
        >
          <p style={{ marginBottom: 12, color: 'var(--text-muted)', fontSize: 14 }}>
            L'affectation sera marquée comme archivée et apparaîtra dans l'onglet <strong>Historique</strong>.
          </p>
          <div className="form-group">
            <label>Raison d'archivage</label>
            <input type="text" className="form-control"
              placeholder="Ex: Fin de service, réorganisation…"
              value={archiveReason}
              onChange={e => setArchiveReason(e.target.value)} />
          </div>
        </Modal>
      )}

      {/* ── Delete confirm ── */}
      {deleteTarget !== null && (
        <ConfirmDialog
          title="Supprimer définitivement ?"
          message="Cette affectation archivée sera supprimée de façon permanente. Êtes-vous sûr ?"
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </>
  );
}
