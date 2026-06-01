using Microsoft.EntityFrameworkCore;
using backend.Data;
using backend.Models;

namespace backend.Repositories
{
    public interface IAffectationRepository
    {
        Task<List<Affectation>> GetAllAsync(bool includeArchived = false);
        Task<Affectation?> GetByIdAsync(int id);
        Task<List<Affectation>> GetArchivedAsync();
        Task<List<Affectation>> GetByRouteIdAsync(int routeId);
        Task<Affectation> CreateAsync(Affectation affectation);
        Task<Affectation> UpdateAsync(Affectation affectation);
        Task<bool> DeleteAsync(int id);
    }

    public class AffectationRepository : IAffectationRepository
    {
        private readonly AppDbContext _context;
        public AffectationRepository(AppDbContext context) { _context = context; }

        private IQueryable<Affectation> WithIncludes() =>
            _context.Affectations
                .Include(a => a.Bus)
                .Include(a => a.Driver).ThenInclude(d => d.User)
                .Include(a => a.Route).ThenInclude(r => r.RouteStops).ThenInclude(rs => rs.Stop)
                .Include(a => a.Schedule)
                .Include(a => a.Trips)
                .Include(a => a.Subscriptions);

        public async Task<List<Affectation>> GetAllAsync(bool includeArchived = false)
        {
            var query = WithIncludes();
            if (!includeArchived) query = query.Where(a => !a.IsArchived);
            return await query.OrderByDescending(a => a.StartDate).ToListAsync();
        }

        public async Task<Affectation?> GetByIdAsync(int id) =>
            await WithIncludes().FirstOrDefaultAsync(a => a.Id == id);

        public async Task<List<Affectation>> GetArchivedAsync() =>
            await WithIncludes()
                .Where(a => a.IsArchived)
                .OrderByDescending(a => a.ArchivedAt)
                .ToListAsync();

        public async Task<List<Affectation>> GetByRouteIdAsync(int routeId) =>
            await WithIncludes()
                .Where(a => a.RouteId == routeId && !a.IsArchived)
                .ToListAsync();

        public async Task<Affectation> CreateAsync(Affectation affectation)
        {
            _context.Affectations.Add(affectation);
            await _context.SaveChangesAsync();
            return (await GetByIdAsync(affectation.Id))!;
        }

        public async Task<Affectation> UpdateAsync(Affectation affectation)
        {
            _context.Affectations.Update(affectation);
            await _context.SaveChangesAsync();
            return affectation;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var a = await _context.Affectations.FindAsync(id);
            if (a == null) return false;
            _context.Affectations.Remove(a);
            await _context.SaveChangesAsync();
            return true;
        }
    }
}
