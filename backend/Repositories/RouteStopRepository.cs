using Microsoft.EntityFrameworkCore;
using backend.Data;
using backend.Models;

namespace backend.Repositories
{
    public interface IRouteStopRepository
    {
        Task<List<RouteStop>> GetAllAsync();
        Task<RouteStop?> GetByIdAsync(int id);
        Task<RouteStop> CreateAsync(RouteStop routeStop);
        Task<RouteStop> UpdateAsync(RouteStop routeStop);
        Task<bool> DeleteAsync(int id);
    }

    public class RouteStopRepository : IRouteStopRepository
    {
        private readonly AppDbContext _context;

        public RouteStopRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<List<RouteStop>> GetAllAsync()
        {
            return await _context.RouteStops
                .Include(rs => rs.Route)
                .Include(rs => rs.Stop)
                .OrderBy(rs => rs.RouteId).ThenBy(rs => rs.StopOrder)
                .ToListAsync();
        }

        public async Task<RouteStop?> GetByIdAsync(int id)
        {
            return await _context.RouteStops
                .Include(rs => rs.Route)
                .Include(rs => rs.Stop)
                .FirstOrDefaultAsync(rs => rs.Id == id);
        }

        public async Task<RouteStop> CreateAsync(RouteStop routeStop)
        {
            _context.RouteStops.Add(routeStop);
            await _context.SaveChangesAsync();
            return routeStop;
        }

        public async Task<RouteStop> UpdateAsync(RouteStop routeStop)
        {
            _context.RouteStops.Update(routeStop);
            await _context.SaveChangesAsync();
            return routeStop;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var routeStop = await _context.RouteStops.FindAsync(id);
            if (routeStop == null) return false;
            _context.RouteStops.Remove(routeStop);
            await _context.SaveChangesAsync();
            return true;
        }
    }
}
