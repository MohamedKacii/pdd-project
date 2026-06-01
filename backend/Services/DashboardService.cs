using Microsoft.EntityFrameworkCore;
using backend.Data;
using backend.Models;

namespace backend.Services
{
    public interface IDashboardService
    {
        Task<object> GetStatsAsync();
    }

    public class DashboardService : IDashboardService
    {
        private readonly AppDbContext _db;
        public DashboardService(AppDbContext db) { _db = db; }

        public async Task<object> GetStatsAsync()
        {
            var today = DateTime.Today;
            var buses = await _db.Buses.ToListAsync();
            var activeBuses = buses.Count(b => b.Status == BusStatus.EN_SERVICE);
            var maintenanceBuses = buses.Count(b => b.Status == BusStatus.HORS_SERVICE);

            var todayTrips = await _db.Trips.Where(t => t.TripDate.Date == today).ToListAsync();
            var completedTrips = todayTrips.Count(t => t.ActualArrival != null);
            var totalTrips = todayTrips.Count;
            var tripCompletionPct = totalTrips > 0 ? (int)Math.Round((double)completedTrips / totalTrips * 100) : 0;

            var avgOccupancy = todayTrips.Count > 0
                ? (int)Math.Round(todayTrips.Average(t => t.OccupancyCount > 0 ? t.OccupancyCount : 0))
                : 0;

            var activeIncidents = await _db.Incidents.CountAsync(i => i.Status != IncidentStatus.RESOLU);

            var activeSubscriptions = await _db.StudentSubscriptions.CountAsync(s => s.IsActive);

            var routes = await _db.Routes.Include(r => r.RouteStops).ToListAsync();
            var schedules = await _db.Schedules.Take(10).ToListAsync();

            return new
            {
                activeBuses,
                totalBuses = buses.Count,
                maintenanceBuses,
                todayTrips = totalTrips,
                completedTrips,
                tripCompletionPct,
                avgOccupancy,
                activeIncidents,
                activeSubscriptions,
                totalRoutes = routes.Count,
                totalSchedules = schedules.Count,
                recentIncidents = await _db.Incidents
                    .OrderByDescending(i => i.Id)
                    .Take(5)
                    .Select(i => new { i.Id, i.Category, i.Description, status = i.Status.ToString() })
                    .ToListAsync()
            };
        }
    }
}
