import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { subscriptionsApi, routesApi } from '../../api';

export default function StudentTicketsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [subs, setSubs] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const rt = await routesApi.getAll();
      setRoutes(rt);
      if (user?.id) {
        try {
          const subData = await subscriptionsApi.getByStudent(user.id);
          setSubs(Array.isArray(subData) ? subData : []);
        } catch { setSubs([]); }
      }
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { loadData(); }, [user]);

  if (loading) return <div className="stu-page-anim" style={{ display:'flex', justifyContent:'center', padding:60 }}><div className="loading-spinner" /></div>;

  const activeSub = subs.find(s => s.isActive || s.status === 'ACTIVE');
  const daysLeft = activeSub ? Math.max(0, Math.ceil((new Date(activeSub.endDate) - new Date()) / 86400000)) : 0;
  const activeRoute = activeSub ? routes.find(r => r.id === activeSub.routeId) : null;

  const getStatusConfig = (sub) => {
    const status = sub.status || (sub.isActive ? 'ACTIVE' : 'INACTIVE');
    switch (status) {
      case 'ACTIVE':
        return { label: 'Actif', pillClass: 'success', icon: '✓' };
      case 'PENDING':
        return { label: 'En attente', pillClass: 'warn', icon: '⏳' };
      case 'REJECTED':
        return { label: 'Rejeté', pillClass: 'danger', icon: '✗' };
      default:
        return { label: 'Inactif', pillClass: 'info', icon: '○' };
    }
  };

  const pendingCount = subs.filter(s => (s.status || '') === 'PENDING').length;

  return (
    <div className="stu-page-anim">
      <div className="stu-page-grid">
        <div className="stu-card stu-panel">
          <div className="stu-card-inner">
            {activeSub ? (
              <div className="stu-ticket-card">
                <div className="stu-eyebrow">Ticket actif</div>
                <h2 style={{ fontSize:28, marginTop:5, color:'var(--text)' }}>Pass Campus</h2>
                <p className="stu-route-sub">Présente ce QR code au conducteur ou au validateur.</p>
                <div className="stu-qr">
                  <div style={{ fontSize:11, textAlign:'center', padding:8 }}>QR-{activeSub.id}<br/>#{user?.firstName} {user?.lastName}</div>
                </div>
                <div className="stu-fare"><span>Utilisateur</span><span>{user?.firstName} {user?.lastName}</span></div>
                <div className="stu-fare"><span>Ligne</span><span>{activeRoute?.code || '—'} — {activeRoute?.name || ''}</span></div>
                <div className="stu-fare"><span>Validité</span><span>{new Date(activeSub.endDate).toLocaleDateString('fr-FR')}</span></div>
                <div className="stu-fare"><span>Jours restants</span><span style={{ color:'var(--success)', fontWeight:900 }}>{daysLeft}</span></div>
                <div className="stu-fare"><span>Statut</span><span style={{ color: 'var(--success)', fontWeight: 800 }}>✓ Actif</span></div>
              </div>
            ) : (
              <div className="stu-empty" style={{ padding:40 }}>
                <div style={{ fontSize:40, marginBottom:16 }}>🎫</div>
                <p>Aucun ticket actif.</p>
                {pendingCount > 0 ? (
                  <p style={{ marginTop: 8, color: 'var(--warning)', fontWeight: 700 }}>⏳ {pendingCount} demande(s) en attente d'approbation par l'administration.</p>
                ) : (
                  <>
                    <p style={{ marginTop: 8 }}>Souscris à un abonnement pour obtenir ton QR code.</p>
                    <button className="stu-btn stu-btn-primary" style={{ marginTop: 16 }} onClick={() => navigate('/student/booking')}>
                      Demander un abonnement
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="stu-card stu-panel">
          <div className="stu-card-inner">
            <div className="stu-card-head">
              <div className="stu-card-title">Mes abonnements</div>
              <span className="stu-card-more" onClick={() => navigate('/student/booking')}>+ Nouveau</span>
            </div>

            {/* Info note */}
            <div style={{ marginTop: 10, marginBottom: 14, padding: '8px 12px', borderRadius: 8, background: 'rgba(90,167,255,0.08)', border: '1px solid rgba(90,167,255,0.2)', color: 'var(--text2)', fontSize: 11 }}>
              ℹ️ L'activation et la désactivation des abonnements sont gérées par l'administration.
            </div>

            <div className="stu-list" style={{ marginTop:10 }}>
              {subs.length > 0 ? subs.map(sub => {
                const r = routes.find(rt => rt.id === sub.routeId);
                const { label, pillClass, icon } = getStatusConfig(sub);
                return (
                  <div className="stu-trip" key={sub.id}>
                    <div className="stu-route-icon">{r?.code?.substring(0,2) || '?'}</div>
                    <div>
                      <div className="stu-trip-line">{r?.name || 'Ligne'}</div>
                      <div className="stu-trip-meta">
                        {new Date(sub.startDate).toLocaleDateString('fr-FR')} → {new Date(sub.endDate).toLocaleDateString('fr-FR')}
                      </div>
                    </div>
                    <span className={`stu-pill ${pillClass}`} title={label}>
                      {icon} {label}
                    </span>
                  </div>
                );
              }) : (
                <div className="stu-empty">
                  Aucun abonnement
                  <div style={{ marginTop: 12 }}>
                    <button className="stu-btn stu-btn-primary" style={{ height: 32, fontSize: 12, padding: '0 16px' }} onClick={() => navigate('/student/booking')}>
                      Faire une demande
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
