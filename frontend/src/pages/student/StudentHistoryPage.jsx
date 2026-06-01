import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { tripsApi, routesApi, schedulesApi, subscriptionsApi, studentProfilesApi } from '../../api';

export default function StudentHistoryPage() {
  const { user } = useAuth();
  const [trips, setTrips] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [t, r, s] = await Promise.all([tripsApi.getAll(), routesApi.getAll(), schedulesApi.getAll()]);
        // Filter trips by student's subscribed routes
        let subscribedRouteIds = [];
        if (user?.id) {
          try {
            const subs = await subscriptionsApi.getByStudent(user.id);
            subscribedRouteIds = (Array.isArray(subs) ? subs : []).map(sub => sub.routeId);
          } catch {}
        }
        const schedRouteMap = {};
        s.forEach(sc => { schedRouteMap[sc.id] = sc.routeId; });
        const filtered = subscribedRouteIds.length > 0
          ? t.filter(tr => subscribedRouteIds.includes(schedRouteMap[tr.scheduleId]))
          : t;
        setTrips(filtered); setRoutes(r); setSchedules(s);
      } catch {} finally { setLoading(false); }
    };
    load();
  }, [user]);

  const exportCSV = () => {
    const headers = 'Date,Ligne,Trajet,Durée,Statut\n';
    const rows = trips.map(t => {
      const sched = schedules.find(s => s.id === t.scheduleId);
      const route = sched ? routes.find(r => r.id === sched.routeId) : null;
      return `${new Date(t.tripDate).toLocaleDateString('fr-FR')},${route?.code||''},${route?.name||''},${t.actualDeparture && t.actualArrival ? 'Complété' : 'En cours'},Validé`;
    }).join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'historique_trajets.csv'; a.click();
  };

  if (loading) return <div className="stu-page-anim" style={{ display:'flex', justifyContent:'center', padding:60 }}><div className="loading-spinner" /></div>;

  return (
    <div className="stu-page-anim">
      <div className="stu-card stu-panel">
        <div className="stu-card-inner">
          <div className="stu-card-head">
            <div className="stu-card-title">Historique des trajets</div>
            <button className="stu-btn stu-btn-secondary" onClick={exportCSV}>Exporter CSV</button>
          </div>
          <div className="table-wrap">
            <table className="stu-table">
              <thead><tr><th>Date</th><th>Ligne</th><th>Trajet</th><th>Durée</th><th>Ticket</th></tr></thead>
              <tbody>
                {trips.map(t => {
                  const sched = schedules.find(s => s.id === t.scheduleId);
                  const route = sched ? routes.find(r => r.id === sched.routeId) : null;
                  const completed = t.actualArrival != null;
                  return (
                    <tr key={t.id}>
                      <td><strong>{new Date(t.tripDate).toLocaleDateString('fr-FR')}</strong></td>
                      <td>{route?.code || '—'}</td>
                      <td>{route ? `${route.departurePoint} → ${route.arrivalPoint}` : '—'}</td>
                      <td>{completed ? 'Complété' : 'En cours'}</td>
                      <td><span className={`stu-pill ${completed ? 'success' : 'warn'}`}>{completed ? 'Validé' : 'En cours'}</span></td>
                    </tr>
                  );
                })}
                {trips.length === 0 && <tr><td colSpan={5} style={{ textAlign:'center', padding:30 }}>Aucun trajet dans l'historique</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
