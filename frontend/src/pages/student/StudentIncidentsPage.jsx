import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { incidentsApi, routesApi } from '../../api';

export default function StudentIncidentsPage() {
  const { user } = useAuth();
  const [routes, setRoutes] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ category: 'Retard de bus', routeId: '', description: '' });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const loadData = async () => {
    try {
      const [r, inc] = await Promise.all([routesApi.getAll(), incidentsApi.getAll()]);
      setRoutes(r);
      // Filter incidents reported by this user
      const myIncidents = (Array.isArray(inc) ? inc : []).filter(i => i.reportedBy === user?.id);
      setIncidents(myIncidents);
      if (r.length > 0 && !form.routeId) setForm(f => ({ ...f, routeId: String(r[0].id) }));
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { loadData(); }, [user]);

  const handleSubmit = async () => {
    setError(''); setSuccess('');
    if (!form.description.trim()) { setError('Veuillez décrire votre incident.'); return; }
    setSubmitting(true);
    try {
      await incidentsApi.create({
        tripId: null,
        reportedBy: user?.id || 0,
        category: form.category,
        description: form.description,
      });
      setSuccess('Incident signalé avec succès ! L\'équipe de support vous contactera.');
      setForm(f => ({ ...f, description: '' }));
      await loadData();
    } catch (e) { setError(e.message || 'Erreur lors du signalement'); }
    finally { setSubmitting(false); }
  };

  const statusConfig = {
    'RESOLU': { label: 'Résolu', pillClass: 'success', icon: '✓' },
    'EN_COURS': { label: 'En cours', pillClass: 'warn', icon: '⏳' },
    'OUVERT': { label: 'Ouvert', pillClass: 'info', icon: '!' },
  };

  if (loading) return <div className="stu-page-anim" style={{ display:'flex', justifyContent:'center', padding:60 }}><div className="loading-spinner" /></div>;

  return (
    <div className="stu-page-anim">
      <div className="stu-page-grid">
        <div className="stu-card stu-panel">
          <div className="stu-card-inner">
            <div className="stu-card-title">Signaler un incident</div>
            <p className="stu-route-sub" style={{ marginTop: 6 }}>Retard, objet perdu, problème de confort ou sécurité — notre équipe vous répond rapidement.</p>
            {error && <div style={{ marginTop:12, padding:'10px 14px', borderRadius:8, background:'var(--danger-bg)', color:'var(--danger)', fontSize:12 }}>⚠ {error}</div>}
            {success && <div style={{ marginTop:12, padding:'12px 16px', borderRadius:10, background:'rgba(53,226,169,0.1)', border:'1px solid rgba(53,226,169,0.3)', color:'var(--success)', fontSize:13, fontWeight:700 }}>✓ {success}</div>}
            <div className="stu-form-grid" style={{ marginTop:15 }}>
              <div className="stu-field">
                <label>Type d'incident</label>
                <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                  <option>Retard de bus</option>
                  <option>Objet perdu</option>
                  <option>Problème de ticket</option>
                  <option>Surcharge</option>
                  <option>Problème de comportement</option>
                  <option>Accident ou blessure</option>
                  <option>Autre</option>
                </select>
              </div>
              <div className="stu-field">
                <label>Ligne concernée</label>
                <select value={form.routeId} onChange={e => setForm({ ...form, routeId: e.target.value })}>
                  <option value="">Sélectionner une ligne...</option>
                  {routes.map(r => <option key={r.id} value={r.id}>{r.code || `R${r.id}`} — {r.name}</option>)}
                </select>
              </div>
              <div className="stu-field full">
                <label>Description de l'incident</label>
                <textarea
                  value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })}
                  placeholder="Décrivez votre incident avec le maximum de détails (date, heure, lieu...)"
                  rows={4}
                />
              </div>
            </div>
            <button className="stu-btn stu-btn-primary stu-btn-full" style={{ marginTop:18 }} onClick={handleSubmit} disabled={submitting}>
              {submitting ? 'Signalement en cours...' : 'Signaler l\'incident'}
            </button>
          </div>
        </div>

        <div className="stu-card stu-panel">
          <div className="stu-card-inner">
            <div className="stu-card-title">Mes incidents signalés</div>
            <div className="stu-list" style={{ marginTop:14 }}>
              {incidents.length > 0 ? incidents.map(inc => {
                const cfg = statusConfig[inc.status] || { label: inc.status, pillClass: 'info', icon: '?' };
                return (
                  <div className="stu-trip" key={inc.id}>
                    <div
                      className={`stu-notif-icon ${inc.status === 'RESOLU' ? 'green' : inc.status === 'EN_COURS' ? 'orange' : 'purple'}`}
                      style={{ width:42, height:42 }}
                    >
                      {cfg.icon}
                    </div>
                    <div>
                      <div className="stu-trip-line">{inc.category}</div>
                      <div className="stu-trip-meta">{inc.description?.substring(0, 55)}{inc.description?.length > 55 ? '...' : ''}</div>
                    </div>
                    <span className={`stu-pill ${cfg.pillClass}`}>{cfg.label}</span>
                  </div>
                );
              }) : (
                <div className="stu-empty">
                  <div style={{ fontSize: 32, marginBottom: 12 }}>🔔</div>
                  <p>Aucun incident signalé</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
