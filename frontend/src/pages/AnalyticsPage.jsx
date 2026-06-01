import { useEffect, useState } from 'react';
import { analyticsApi } from '../api/auth';

export default function AnalyticsPage() {
  const [overview, setOverview] = useState(null);
  const [dailyVolume, setDailyVolume] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [peakHours, setPeakHours] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [fleet, setFleet] = useState([]);

  useEffect(() => {
    analyticsApi.getOverview().then(setOverview).catch(() => {});
    analyticsApi.getDailyVolume(14).then(setDailyVolume).catch(() => {});
    analyticsApi.getRoutePopularity().then(setRoutes).catch(() => {});
    analyticsApi.getPeakHours().then(setPeakHours).catch(() => {});
    analyticsApi.getIncidentBreakdown().then(setIncidents).catch(() => {});
    analyticsApi.getFleetUtilization().then(setFleet).catch(() => {});
  }, []);

  const o = overview || {};
  const maxVol = Math.max(...dailyVolume.map(d => d.passengers || 0), 1);
  const today = new Date().getDate();

  const incidentColors = { 'Delays': '#ff4d5e', 'Mechanical': '#ffbe55', 'Overcrowding': '#5aa7ff', 'Other': '#a6adbb' };

  return (
    <div className="page analytics-v2">
      {/* Command Hero */}
      <div className="analytics-command trango-card" style={{'--stagger': 0}}>
        <div className="av2-head">
          <div className="av2-title-wrap">
            <div className="av2-icon">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 20V10M12 20V4M6 20v-6"/></svg>
            </div>
            <div>
              <div className="av2-eyebrow">Performance Analytics</div>
              <h1 className="av2-title">Tableau de bord analytique</h1>
              <p className="av2-sub">Analyse détaillée des performances du réseau de transport, passagers quotidiens, popularité des lignes et alertes.</p>
            </div>
          </div>
          <div className="av2-actions">
            <div className="av2-pill live">LIVE</div>
            <div className="av2-pill">14 derniers jours</div>
          </div>
        </div>

        {/* KPIs */}
        <div className="av2-scoreboard">
          <div className="av2-kpi good" style={{'--glow': 'rgba(53,226,169,.16)', '--c': 'var(--success)'}}>
            <div className="av2-kpi-top">
              <div className="av2-kpi-label">Trajets / semaine</div>
              <div className="av2-kpi-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
              </div>
            </div>
            <div className="av2-kpi-main">
              <div className="av2-kpi-value">{o.weeklyTrips || 0}</div>
              <div className="av2-kpi-trend">↑ {o.weeklyTripsTrend || 0}%</div>
            </div>
            <div className="av2-kpi-foot">vs semaine précédente</div>
          </div>
          <div className="av2-kpi" style={{'--glow': 'rgba(90,167,255,.16)', '--c': 'var(--info)'}}>
            <div className="av2-kpi-top">
              <div className="av2-kpi-label">Passagers</div>
              <div className="av2-kpi-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
              </div>
            </div>
            <div className="av2-kpi-main">
              <div className="av2-kpi-value">{o.totalPassengers || 0}</div>
              <div className="av2-kpi-trend">↑ {o.passengersTrend || 0}%</div>
            </div>
            <div className="av2-kpi-foot">total cette semaine</div>
          </div>
          <div className="av2-kpi good" style={{'--glow': 'rgba(168,85,247,.16)', '--c': 'var(--accent2)'}}>
            <div className="av2-kpi-top">
              <div className="av2-kpi-label">Occupation moy.</div>
              <div className="av2-kpi-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M18 20V10M12 20V4M6 20v-6"/></svg>
              </div>
            </div>
            <div className="av2-kpi-main">
              <div className="av2-kpi-value">{o.avgOccupancy || 0}<small>%</small></div>
              <div className="av2-kpi-trend">↑ {o.occupancyTrend || 0}%</div>
            </div>
            <div className="av2-kpi-foot">capacité utilisée</div>
          </div>
          <div className="av2-kpi warn" style={{'--glow': 'rgba(255,190,85,.16)', '--c': 'var(--warning)'}}>
            <div className="av2-kpi-top">
              <div className="av2-kpi-label">Ponctualité</div>
              <div className="av2-kpi-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
              </div>
            </div>
            <div className="av2-kpi-main">
              <div className="av2-kpi-value">{o.onTimeRate || 0}<small>%</small></div>
              <div className="av2-kpi-trend">↓ {Math.abs(o.onTimeTrend || 0)}%</div>
            </div>
            <div className="av2-kpi-foot">arrivées à l'heure</div>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="av2-main">
        {/* Daily Chart */}
        <div className="av2-panel trango-card" style={{'--stagger': 1}}>
          <div className="av2-panel-head">
            <div>
              <div className="av2-panel-title">Volume Quotidien</div>
              <div className="av2-panel-sub">Passagers par jour sur les 14 derniers jours</div>
            </div>
            <div className="av2-segment">
              <button className="active">14j</button>
              <button>30j</button>
              <button>90j</button>
            </div>
          </div>
          <div className="av2-chart">
            <div className="av2-chart-grid"><i/><i/><i/><i/></div>
            <div className="av2-yaxis">
              <span>{Math.round(maxVol)}</span>
              <span>{Math.round(maxVol * 0.75)}</span>
              <span>{Math.round(maxVol * 0.5)}</span>
              <span>{Math.round(maxVol * 0.25)}</span>
              <span>0</span>
            </div>
            <div className="av2-bars">
              {dailyVolume.map((d, i) => (
                <div key={i} className={`av2-bar${d.day === today ? ' today' : ''}`}>
                  <span style={{'--h': `${(d.passengers / maxVol) * 100}%`, '--i': i}} />
                  <label>{d.day}</label>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Route Popularity */}
        <div className="av2-panel trango-card" style={{'--stagger': 2}}>
          <div className="av2-panel-head">
            <div>
              <div className="av2-panel-title">Popularité des Lignes</div>
              <div className="av2-panel-sub">Classement par nombre de passagers</div>
            </div>
          </div>
          <div className="av2-route-body">
            {(Array.isArray(routes) ? routes : []).slice(0, 5).map((r, i) => (
              <div key={r.id || i} className="av2-route">
                <div className="av2-rank">#{i + 1}</div>
                <div>
                  <div className="av2-route-name">{r.name || r.code}</div>
                  <div className="av2-route-meta">{r.stops} arrêts · {r.buses} bus actifs</div>
                  <div className="av2-route-status">Opérationnel</div>
                </div>
                <div className="av2-route-value">
                  {r.passengers}<small> pax</small>
                </div>
                <div className="av2-route-track">
                  <span style={{'--w': `${r.percentage}%`}} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Grid */}
      <div className="av2-bottom">
        {/* Incidents Breakdown */}
        <div className="av2-mini trango-card" style={{'--stagger': 3}}>
          <div className="av2-mini-title">
            Répartition Incidents
            <span>Actifs</span>
          </div>
          {(Array.isArray(incidents) ? incidents : []).map((inc, i) => (
            <div key={i} className="av2-split-row">
              <div className="av2-name">{inc.type}</div>
              <div className="av2-line">
                <span style={{'--w': `${inc.percentage}%`, '--c': incidentColors[inc.type] || '#ff4d5e'}} />
              </div>
              <div className="av2-pct">{inc.percentage}%</div>
            </div>
          ))}
          <div className="av2-mini-footer">
            <span>Total: <b>{incidents.reduce?.((a, c) => a + (c.count || 0), 0) || 0}</b> incidents</span>
          </div>
        </div>

        {/* Peak Hours */}
        <div className="av2-mini trango-card" style={{'--stagger': 4}}>
          <div className="av2-mini-title">
            Heures de Pointe
            <span>Demande relative</span>
          </div>
          <div className="av2-peak">
            {(Array.isArray(peakHours) ? peakHours : []).map((ph, i) => (
              <div key={i} className={`av2-peak-col${ph.isHot ? ' hot' : ''}`}>
                <span style={{'--h': `${ph.demand}%`}} />
                <label>{ph.hour}</label>
              </div>
            ))}
          </div>
        </div>

        {/* Fleet Utilization */}
        <div className="av2-mini trango-card" style={{'--stagger': 5}}>
          <div className="av2-mini-title">
            Utilisation Flotte
            <span>Véhicules</span>
          </div>
          {(Array.isArray(fleet) ? fleet : []).slice(0, 5).map((bus, i) => (
            <div key={bus.id || i} className="av2-fleet-row">
              <div className="av2-name">{bus.plate}</div>
              <div className="av2-line">
                <span style={{
                  '--w': `${bus.utilization}%`,
                  '--c': bus.utilization > 70 ? 'var(--success)' : bus.utilization > 30 ? 'var(--warning)' : 'var(--danger)'
                }} />
              </div>
              <div className="av2-fleet-state">{bus.utilization}%</div>
            </div>
          ))}
          <div className="av2-mini-footer">
            <span>Flotte totale: <b>{fleet.length}</b></span>
          </div>
        </div>
      </div>
    </div>
  );
}
