import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { incidentsApi, routesApi } from '../../api';

export default function StudentSupportPage() {
  const { user } = useAuth();
  const [routes, setRoutes] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ category: 'Retard de bus', routeId: '', description: '' });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [trips, setTrips] = useState([]);

  const loadData = async () => {
    try {
      const [r, inc, t] = await Promise.all([routesApi.getAll(), incidentsApi.getAll(), tripsApi.getAll()]);
      setRoutes(r);
      setTrips(t);
      // Filter incidents reported by this user
      const myIncidents = (Array.isArray(inc) ? inc : []).filter(i => i.reportedBy === user?.id);
      setIncidents(myIncidents);
      if (r.length > 0 && !form.routeId) setForm(f => ({ ...f, routeId: r[0].id }));
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { loadData(); }, [user]);

  const handleSubmit = async () => {
    setError(''); setSuccess('');
    if (!form.description.trim()) { setError('Veuillez entrer un message.'); return; }
    setSubmitting(true);
    try {
      // Create incident - needs a valid tripId for foreign key constraint
      const validTrip = trips.length > 0 ? trips[0].id : 1; 
      
      await incidentsApi.create({
        tripId: validTrip,
        reportedBy: user?.id || 0,
        category: form.category,
        description: form.description,
        status: 0, // OUVERT
      });
      setSuccess('Demande envoyée avec succès !');
      setForm({ ...form, description: '' });
      await loadData();
    } catch (e) { setError(e.message || 'Erreur lors de l\'envoi'); }
    finally { setSubmitting(false); }
  };

  if (loading) return <div className="stu-page-anim" style={{ display:'flex', justifyContent:'center', padding:60 }}><div className="loading-spinner" /></div>;

  return (
    <div className="stu-page-anim">
      <div className="stu-page-grid">
        <div className="stu-card stu-panel">
          <div className="stu-card-inner">
            <div className="stu-card-title">Contacter le support</div>
            {error && <div style={{ marginTop:12, padding:'10px 14px', borderRadius:8, background:'var(--danger-bg)', color:'var(--danger)', fontSize:12 }}>⚠ {error}</div>}
            {success && <div style={{ marginTop:12, padding:'10px 14px', borderRadius:8, background:'var(--success-bg)', color:'var(--success)', fontSize:12 }}>✓ {success}</div>}
            <div className="stu-form-grid" style={{ marginTop:15 }}>
              <div className="stu-field">
                <label>Sujet</label>
                <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                  <option>Retard de bus</option>
                  <option>Objet perdu</option>
                  <option>Problème ticket</option>
                  <option>Surcharge</option>
                  <option>Autre</option>
                </select>
              </div>
              <div className="stu-field">
                <label>Ligne concernée</label>
                <select value={form.routeId} onChange={e => setForm({ ...form, routeId: e.target.value })}>
                  {routes.map(r => <option key={r.id} value={r.id}>{r.code || `R${r.id}`} — {r.name}</option>)}
                </select>
              </div>
              <div className="stu-field full">
                <label>Message</label>
                <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Décrivez votre problème..." />
              </div>
            </div>
            <button className="stu-btn stu-btn-primary stu-btn-full" style={{ marginTop:18 }} onClick={handleSubmit} disabled={submitting}>
              {submitting ? 'Envoi...' : 'Envoyer la demande'}
            </button>
          </div>
        </div>

        <div className="stu-card stu-panel">
          <div className="stu-card-inner">
            <div className="stu-card-title">Mes tickets support</div>
            <div className="stu-list" style={{ marginTop:14 }}>
              {incidents.length > 0 ? incidents.map(inc => (
                <div className="stu-trip" key={inc.id}>
                  <div className={`stu-notif-icon ${inc.status === 'RESOLU' ? 'green' : inc.status === 'EN_COURS' ? 'orange' : 'purple'}`} style={{ width:42, height:42 }}>
                    {inc.status === 'RESOLU' ? '✓' : inc.status === 'EN_COURS' ? '⏳' : '!'}
                  </div>
                  <div>
                    <div className="stu-trip-line">{inc.category}</div>
                    <div className="stu-trip-meta">{inc.description?.substring(0, 50)}{inc.description?.length > 50 ? '...' : ''}</div>
                  </div>
                  <span className={`stu-pill ${inc.status === 'RESOLU' ? 'success' : inc.status === 'EN_COURS' ? 'warn' : 'info'}`}>
                    {inc.status === 'RESOLU' ? 'Résolu' : inc.status === 'EN_COURS' ? 'En cours' : 'Ouvert'}
                  </span>
                </div>
              )) : <div className="stu-empty">Aucun ticket support</div>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
