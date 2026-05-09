import { useState, useEffect } from 'react';
import { busesApi, tripsApi, incidentsApi } from '../api';

export default function DashboardPage() {
  const [stats, setStats] = useState({ buses: 0, totalBuses: 0, trips: 0, avgOccupancy: 0, incidents: 0 });

  useEffect(() => {
    async function load() {
      try {
        const [buses, trips, incidents] = await Promise.all([
          busesApi.getAll(), tripsApi.getAll(), incidentsApi.getAll()
        ]);
        const activeBuses = buses.filter(b => b.status === 'EN_SERVICE').length;
        const todayTrips = trips.filter(t => new Date(t.tripDate).toDateString() === new Date().toDateString());
        const avgOcc = todayTrips.length > 0
          ? Math.round(todayTrips.reduce((sum, t) => sum + (t.maxCapacity > 0 ? (t.occupancyCount / t.maxCapacity) * 100 : 0), 0) / todayTrips.length)
          : 0;
        const activeIncidents = incidents.filter(i => i.status !== 'RESOLU').length;
        setStats({ buses: activeBuses, totalBuses: buses.length, trips: todayTrips.length, avgOccupancy: avgOcc, incidents: activeIncidents });
      } catch (e) { console.error(e); }
    }
    load();
  }, []);

  return (
    <>
      <div className="page-header">
        <div>
          <h2>Dashboard Overview</h2>
          <p>Métriques en direct et statut de la flotte pour la période opérationnelle en cours.</p>
        </div>
      </div>

      <div className="stat-cards">
        <div className="stat-card">
          <div className="stat-card-icon">🚌</div>
          <div className="stat-card-label">Total Bus Actifs</div>
          <div className="stat-card-value">{stats.buses} <span style={{fontSize:14,fontWeight:400,color:'var(--gray-400)'}}>/ {stats.totalBuses}</span></div>
          <div className="stat-card-sub"><span className="badge badge-green">● Normal</span> {stats.totalBuses > 0 ? Math.round((stats.buses/stats.totalBuses)*100) : 0}% Utilisation flotte</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon">👥</div>
          <div className="stat-card-label">Trajets Aujourd'hui</div>
          <div className="stat-card-value">{stats.trips}</div>
          <div className="stat-card-sub">↑ Trajets planifiés</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon">📊</div>
          <div className="stat-card-label">Taux d'Occupation Moyen</div>
          <div className="stat-card-value">{stats.avgOccupancy}%</div>
          <div className="stat-card-sub">{stats.avgOccupancy > 80 ? <span className="badge badge-orange">⚠ Volume élevé</span> : <span className="badge badge-green">● Normal</span>}</div>
        </div>
        <div className="stat-card alert">
          <div className="stat-card-icon">⚠️</div>
          <div className="stat-card-label">Incidents Actifs</div>
          <div className="stat-card-value">{stats.incidents}</div>
          <div className="stat-card-sub">{stats.incidents > 0 ? <span className="badge badge-red">● Attention requise</span> : <span className="badge badge-green">● Aucun</span>}</div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3>Activité Récente</h3>
        </div>
        <div style={{padding:40,textAlign:'center',color:'var(--gray-400)'}}>
          <p>📊 Connectez la base de données PostgreSQL et ajoutez des données pour voir les statistiques en direct.</p>
        </div>
      </div>
    </>
  );
}
