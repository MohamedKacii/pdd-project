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
        Task<List<Trip>> GetByAffectationIdAsync(int affectationId);
    }

    public class TripRepository : ITripRepository
    {
        private readonly AppDbContext _context;
        public TripRepository(AppDbContext context) { _context = context; }

        private IQueryable<Trip> WithIncludes() =>
            _context.Trips
                .Include(t => t.Affectation).ThenInclude(a => a.Route)
                .Include(t => t.Affectation).ThenInclude(a => a.Bus)
                .Include(t => t.Affectation).ThenInclude(a => a.Driver).ThenInclude(d => d.User)
                .Include(t => t.Affectation).ThenInclude(a => a.Schedule)
                .Include(t => t.Incidents);

        public async Task<List<Trip>> GetAllAsync() =>
            await WithIncludes().OrderByDescending(t => t.TripDate).ToListAsync();

        public async Task<Trip?> GetByIdAsync(int id) =>
            await WithIncludes().FirstOrDefaultAsync(t => t.Id == id);

        public async Task<Trip> CreateAsync(Trip trip)
        {
            _context.Trips.Add(trip);
            await _context.SaveChangesAsync();
            return (await GetByIdAsync(trip.Id))!;
        }

        public async Task<Trip> UpdateAsync(Trip trip)
        {
            _context.Trips.Update(trip);
            await _context.SaveChangesAsync();
            return trip;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var trip = await _context.Trips.FindAsync(id);
            if (trip == null) return false;
            _context.Trips.Remove(trip);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<List<Incident>> GetIncidentsAsync(int tripId) =>
            await _context.Incidents
                .Include(i => i.Reporter)
                .Where(i => i.TripId == tripId)
                .OrderBy(i => i.Id)
                .ToListAsync();

        public async Task<List<Trip>> GetByAffectationIdAsync(int affectationId) =>
            await WithIncludes()
                .Where(t => t.AffectationId == affectationId)
                .OrderByDescending(t => t.TripDate)
                .ToListAsync();
    }
}
