using Microsoft.EntityFrameworkCore;
using backend.Data;
using backend.Models;

namespace backend.Repositories
{
    public interface IIncidentRepository
    {
        Task<List<Incident>> GetAllAsync();
        Task<Incident?> GetByIdAsync(int id);
        Task<Incident> CreateAsync(Incident incident);
        Task<Incident> UpdateAsync(Incident incident);
        Task<bool> DeleteAsync(int id);
    }

    public class IncidentRepository : IIncidentRepository
    {
        private readonly AppDbContext _context;
        public IncidentRepository(AppDbContext context) { _context = context; }

        public async Task<List<Incident>> GetAllAsync()
        {
            return await _context.Incidents
                .Include(i => i.Trip).ThenInclude(t => t.Affectation).ThenInclude(a => a.Route)
                .Include(i => i.Reporter)
                .OrderByDescending(i => i.Id).ToListAsync();
        }

        public async Task<Incident?> GetByIdAsync(int id)
        {
            return await _context.Incidents
                .Include(i => i.Trip).Include(i => i.Reporter)
                .FirstOrDefaultAsync(i => i.Id == id);
        }

        public async Task<Incident> CreateAsync(Incident incident) { _context.Incidents.Add(incident); await _context.SaveChangesAsync(); return incident; }
        public async Task<Incident> UpdateAsync(Incident incident) { _context.Incidents.Update(incident); await _context.SaveChangesAsync(); return incident; }

        public async Task<bool> DeleteAsync(int id)
        {
            var incident = await _context.Incidents.FindAsync(id);
            if (incident == null) return false;
            _context.Incidents.Remove(incident); await _context.SaveChangesAsync(); return true;
        }
    }
}
