import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { stopsApi, routesApi, subscriptionsApi } from '../../api';

export default function StudentBookingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stops, setStops] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [myRequests, setMyRequests] = useState([]);
  const [routeId, setRouteId] = useState('');
  const [matchedRoute, setMatchedRoute] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  // Fixed 1-year offer: today → today + 1 year
  const today = new Date();
  const startDate = today.toISOString().split('T')[0];
  const endDateObj = new Date(today);
  endDateObj.setFullYear(endDateObj.getFullYear() + 1);
  const endDate = endDateObj.toISOString().split('T')[0];

  const formatDateFR = (d) => new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });

  const loadData = async () => {
    try {
      const [s, r] = await Promise.all([stopsApi.getAll(), routesApi.getAll()]);
      setStops(s); setRoutes(r);
      if (r.length > 0 && !routeId) setRouteId(String(r[0].id));

      if (user?.id) {
        try {
          const subs = await subscriptionsApi.getByStudent(user.id);
          setMyRequests(Array.isArray(subs) ? subs : []);
        } catch { setMyRequests([]); }
      }
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { loadData(); }, [user]);

  useEffect(() => {
    if (routeId) {
      const r = routes.find(rt => rt.id === parseInt(routeId));
      setMatchedRoute(r || null);
    } else { setMatchedRoute(null); }
  }, [routeId, routes]);

  const handleSubmit = async () => {
    setError(''); setSuccess('');
    if (!routeId) { setError('Sélectionne une ligne.'); return; }
    // Check if student already has a pending or active sub for this route
    const existing = myRequests.find(r => r.routeId === parseInt(routeId) && (r.status === 'PENDING' || r.status === 'ACTIVE'));
    if (existing) {
      setError('Tu as déjà une demande en attente ou un abonnement actif pour cette ligne.');
      return;
    }
    setSubmitting(true);
    try {
      await subscriptionsApi.create({
        studentId: user.id,
        routeId: parseInt(routeId),
        startDate,
        endDate,
      });
      setSuccess('✓ Demande envoyée ! Elle sera examinée par l\'administration et vous serez notifié.');
      await loadData();
    } catch (e) { setError(e.message || "Erreur lors de l'envoi de la demande"); }
    finally { setSubmitting(false); }
  };

  const statusColor = (status) => {
    if (status === 'ACTIVE') return 'var(--success)';
    if (status === 'PENDING') return 'var(--warning)';
    if (status === 'REJECTED') return 'var(--danger)';
    return 'var(--text3)';
  };
  const statusLabel = (status) => {
    if (status === 'ACTIVE') return 'Actif';
    if (status === 'PENDING') return 'En attente';
    if (status === 'REJECTED') return 'Rejeté';
    return 'Inactif';
  };

  if (loading) return <div className="stu-page-anim" style={{ display: 'flex', justifyContent: 'center', padding: 60 }}><div className="loading-spinner" /></div>;

  const routeStops = matchedRoute?.routeStops?.map(rs => stops.find(s => s.id === rs.stopId)).filter(Boolean) || [];

  return (
    <div className="stu-page-anim">
      <div className="stu-page-grid">
        <div className="stu-card stu-panel">
          <div className="stu-card-inner">
            <div className="stu-card-head">
              <div>
                <div className="stu-card-title">Demande d'abonnement</div>
                <p className="stu-route-sub">Choisis ta ligne de transport. L'abonnement est valable pour une durée de 1 an.</p>
              </div>
            </div>

            {/* Offer banner */}
            <div style={{ marginBottom: 18, padding: '16px 18px', borderRadius: 14, background: 'linear-gradient(135deg, rgba(90,167,255,0.12) 0%, rgba(126,87,255,0.10) 100%)', border: '1px solid rgba(90,167,255,0.25)', display: 'flex', gap: 14, alignItems: 'center' }}>
              <div style={{ width: 48, height: 48, borderRadius: 12, background: 'linear-gradient(135deg, #5aa7ff 0%, #7e57ff 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/>
                </svg>
              </div>
              <div>
                <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--text1)' }}>Abonnement annuel — 1 an</div>
                <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 2 }}>
                  Du <strong>{formatDateFR(startDate)}</strong> au <strong>{formatDateFR(endDate)}</strong>
                </div>
              </div>
            </div>

            {/* Info banner */}
            <div style={{ marginBottom: 14, padding: '10px 14px', borderRadius: 10, background: 'rgba(90,167,255,0.1)', border: '1px solid rgba(90,167,255,0.25)', color: 'var(--info)', fontSize: 12, display: 'flex', gap: 8, alignItems: 'flex-start' }}>
              <span>ℹ️</span>
              <span>Votre demande sera soumise à l'administration qui l'acceptera ou la rejettera. Vous verrez le statut dans <strong>Mes tickets</strong>.</span>
            </div>

            {error && <div style={{ marginBottom: 14, padding: '10px 14px', borderRadius: 8, background: 'var(--danger-bg)', color: 'var(--danger)', fontSize: 12 }}>⚠ {error}</div>}
            {success && (
              <div style={{ marginBottom: 14, padding: '14px 16px', borderRadius: 12, background: 'rgba(53,226,169,0.1)', border: '1px solid rgba(53,226,169,0.3)', color: 'var(--success)', fontSize: 13, fontWeight: 700 }}>
                {success}
                <div style={{ marginTop: 8 }}>
                  <button className="stu-btn stu-btn-primary" style={{ height: 30, fontSize: 11, padding: '0 14px' }} onClick={() => navigate('/student/tickets')}>
                    Voir mes abonnements →
                  </button>
                </div>
              </div>
            )}

            <div className="stu-form-grid">
              <div className="stu-field full">
                <label>Ligne</label>
                <select value={routeId} onChange={e => setRouteId(e.target.value)}>
                  <option value="">Sélectionner une ligne...</option>
                  {routes.map(r => <option key={r.id} value={r.id}>{r.code || `R${r.id}`} — {r.name} ({r.departurePoint} → {r.arrivalPoint})</option>)}
                </select>
              </div>
            </div>
            <button className="stu-btn stu-btn-primary stu-btn-full" style={{ marginTop: 18 }} onClick={handleSubmit} disabled={submitting}>
              {submitting ? 'Envoi en cours...' : 'Souscrire à l\'abonnement annuel'}
            </button>
          </div>
        </div>

        <div className="stu-card stu-panel">
          <div className="stu-card-inner">
            <div className="stu-card-title">Résumé de la ligne</div>
            {matchedRoute ? (
              <div style={{ marginTop: 14 }}>
                <div className="stu-fare"><span>Ligne</span><span>{matchedRoute.code || `R${matchedRoute.id}`}</span></div>
                <div className="stu-fare"><span>Nom</span><span>{matchedRoute.name}</span></div>
                <div className="stu-fare"><span>Départ</span><span>{matchedRoute.departurePoint}</span></div>
                <div className="stu-fare"><span>Arrivée</span><span>{matchedRoute.arrivalPoint}</span></div>
                <div className="stu-fare"><span>Arrêts</span><span>{matchedRoute.routeStops?.length || 0} arrêts</span></div>
                <div className="stu-fare"><span>Durée</span><span style={{ fontWeight: 700, color: 'var(--primary)' }}>1 an</span></div>
                <div className="stu-fare"><span>Période</span><span>{formatDateFR(startDate)} → {formatDateFR(endDate)}</span></div>
                {routeStops.length > 0 && (
                  <div style={{ marginTop: 14 }}>
                    <div style={{ fontSize: 11, fontWeight: 900, color: 'var(--text2)', marginBottom: 8, textTransform: 'uppercase' }}>Arrêts de la ligne</div>
                    {routeStops.map((s, i) => (
                      <div key={s.id} className="stu-trip" style={{ marginBottom: 6 }}>
                        <div className="stu-route-icon" style={{ width: 30, height: 30, fontSize: 11 }}>{i + 1}</div>
                        <div><div className="stu-trip-line" style={{ fontSize: 12 }}>{s.name}</div><div className="stu-trip-meta">{s.location}</div></div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="stu-empty" style={{ padding: 20 }}>Sélectionne une ligne pour voir le résumé</div>
            )}

            {/* My pending/recent requests */}
            {myRequests.length > 0 && (
              <div style={{ marginTop: 20 }}>
                <div style={{ fontSize: 11, fontWeight: 900, color: 'var(--text2)', marginBottom: 10, textTransform: 'uppercase' }}>Mes demandes récentes</div>
                {myRequests.slice(0, 3).map(req => {
                  const r = routes.find(rt => rt.id === req.routeId);
                  return (
                    <div key={req.id} className="stu-trip" style={{ marginBottom: 6 }}>
                      <div className="stu-route-icon" style={{ fontSize: 11 }}>{r?.code?.substring(0, 2) || '?'}</div>
                      <div>
                        <div className="stu-trip-line" style={{ fontSize: 12 }}>{r?.name || 'Ligne'}</div>
                        <div className="stu-trip-meta">{new Date(req.startDate).toLocaleDateString('fr-FR')} → {new Date(req.endDate).toLocaleDateString('fr-FR')}</div>
                      </div>
                      <span style={{ fontSize: 11, fontWeight: 800, color: statusColor(req.status) }}>{statusLabel(req.status)}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
