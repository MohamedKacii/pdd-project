using Microsoft.EntityFrameworkCore;
using backend.Data;
using backend.Models;

namespace backend.Repositories
{
    public interface ITripRepository
    {
        Task<List<Trip>> GetAllAsync();
        Task<Trip?> GetByIdAsync(int id);
        Task<Trip> CreateAsync(Trip trip);
        Task<Trip> UpdateAsync(Trip trip);
        Task<bool> DeleteAsync(int id);
        Task<List<Incident>> GetIncidentsAsync(int tripId);
        Task<bool> HasDriverTripOnDateAsync(int driverId, DateTime tripDate, int? excludeTripId = null);
    }

    public class TripRepository : ITripRepository
    {
        private readonly AppDbContext _context;
        public TripRepository(AppDbContext context) { _context = context; }

        public async Task<List<Trip>> GetAllAsync()
        {
            return await _context.Trips
                .Include(t => t.Schedule).ThenInclude(s => s.Route)
                .Include(t => t.Bus)
                .Include(t => t.Driver).ThenInclude(d => d.User)
                .Include(t => t.Incidents)
                .OrderByDescending(t => t.TripDate).ToListAsync();
        }

        public async Task<Trip?> GetByIdAsync(int id)
        {
            return await _context.Trips
                .Include(t => t.Schedule).ThenInclude(s => s.Route)
                .Include(t => t.Bus).Include(t => t.Driver).ThenInclude(d => d.User)
                .Include(t => t.Incidents)
                .FirstOrDefaultAsync(t => t.Id == id);
        }

        public async Task<Trip> CreateAsync(Trip trip) { _context.Trips.Add(trip); await _context.SaveChangesAsync(); return trip; }
        public async Task<Trip> UpdateAsync(Trip trip) { _context.Trips.Update(trip); await _context.SaveChangesAsync(); return trip; }

        public async Task<bool> DeleteAsync(int id)
        {
            var trip = await _context.Trips.FindAsync(id);
            if (trip == null) return false;
            _context.Trips.Remove(trip); await _context.SaveChangesAsync(); return true;
        }

        public async Task<List<Incident>> GetIncidentsAsync(int tripId)
        {
            return await _context.Incidents.Include(i => i.Reporter)
                .Where(i => i.TripId == tripId).OrderBy(i => i.Id).ToListAsync();
        }

        public async Task<bool> HasDriverTripOnDateAsync(int driverId, DateTime tripDate, int? excludeTripId = null)
        {
            var query = _context.Trips.Where(t => t.DriverId == driverId && t.TripDate.Date == tripDate.Date);
            if (excludeTripId.HasValue) query = query.Where(t => t.Id != excludeTripId.Value);
            return await query.AnyAsync();
        }
    }
}
