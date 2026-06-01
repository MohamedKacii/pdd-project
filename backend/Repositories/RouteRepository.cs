using Microsoft.EntityFrameworkCore;
using backend.Data;
using backend.Models;
using Route = backend.Models.Route;

namespace backend.Repositories
{
    public interface IRouteRepository
    {
        Task<List<Route>> GetAllAsync();
        Task<Route?> GetByIdAsync(int id);
        Task<Route> CreateAsync(Route route);
        Task<Route> UpdateAsync(Route route);
        Task<bool> DeleteAsync(int id);
        Task<List<RouteStop>> GetStopsAsync(int routeId);
        Task<List<StudentSubscription>> GetActiveSubscriptionsAsync(int routeId);
    }

    public class RouteRepository : IRouteRepository
    {
        private readonly AppDbContext _context;

        public RouteRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<List<Route>> GetAllAsync()
        {
            return await _context.Routes
                .Include(r => r.RouteStops)
                .Include(r => r.Affectations)
                .OrderBy(r => r.Id)
                .ToListAsync();
        }

        public async Task<Route?> GetByIdAsync(int id)
        {
            return await _context.Routes
                .Include(r => r.RouteStops)
                .Include(r => r.Affectations)
                .FirstOrDefaultAsync(r => r.Id == id);
        }

        public async Task<Route> CreateAsync(Route route)
        {
            _context.Routes.Add(route);
            await _context.SaveChangesAsync();
            return route;
        }

        public async Task<Route> UpdateAsync(Route route)
        {
            // The route is already tracked by EF Core. Just save changes.
            await _context.SaveChangesAsync();
            return route;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var route = await _context.Routes.FindAsync(id);
            if (route == null) return false;
            
            try
            {
                _context.Routes.Remove(route);
                await _context.SaveChangesAsync();
                return true;
            }
            catch (DbUpdateException)
            {
                throw new InvalidOperationException("Impossible de supprimer cette ligne car elle est affectée à des bus ou a des abonnements actifs.");
            }
        }

        public async Task<List<RouteStop>> GetStopsAsync(int routeId)
        {
            return await _context.RouteStops
                .Include(rs => rs.Stop)
                .Where(rs => rs.RouteId == routeId)
                .OrderBy(rs => rs.StopOrder)
                .ToListAsync();
        }

        public async Task<List<StudentSubscription>> GetActiveSubscriptionsAsync(int routeId)
        {
            return await _context.StudentSubscriptions
                .Include(ss => ss.Student).ThenInclude(s => s.User)
                .Include(ss => ss.Affectation).ThenInclude(a => a.Route)
                .Where(ss => ss.Affectation.RouteId == routeId && ss.IsActive)
                .ToListAsync();
        }
    }
}
