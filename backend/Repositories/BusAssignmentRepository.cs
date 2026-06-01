using Microsoft.EntityFrameworkCore;
using backend.Data;
using backend.Models;

namespace backend.Repositories
{
    // Kept for backward compatibility — new code should use IAffectationRepository
    public interface IBusAssignmentRepository
    {
        Task<List<Affectation>> GetAllAsync();
        Task<Affectation?> GetByIdAsync(int id);
        Task<Affectation> CreateAsync(Affectation assignment);
        Task<Affectation> UpdateAsync(Affectation assignment);
        Task<bool> DeleteAsync(int id);
        Task<List<Affectation>> GetByBusIdAsync(int busId);
    }

    public class BusAssignmentRepository : IBusAssignmentRepository
    {
        private readonly AppDbContext _context;
        public BusAssignmentRepository(AppDbContext context) { _context = context; }

        public async Task<List<Affectation>> GetAllAsync() =>
            await _context.Affectations.Include(a => a.Bus).Include(a => a.Route)
                .Include(a => a.Driver).ThenInclude(d => d.User).Include(a => a.Schedule)
                .OrderByDescending(a => a.StartDate).ToListAsync();

        public async Task<Affectation?> GetByIdAsync(int id) =>
            await _context.Affectations.Include(a => a.Bus).Include(a => a.Route)
                .Include(a => a.Driver).ThenInclude(d => d.User).Include(a => a.Schedule)
                .FirstOrDefaultAsync(a => a.Id == id);

        public async Task<Affectation> CreateAsync(Affectation assignment)
        { _context.Affectations.Add(assignment); await _context.SaveChangesAsync(); return assignment; }

        public async Task<Affectation> UpdateAsync(Affectation assignment)
        { _context.Affectations.Update(assignment); await _context.SaveChangesAsync(); return assignment; }

        public async Task<bool> DeleteAsync(int id)
        {
            var a = await _context.Affectations.FindAsync(id);
            if (a == null) return false;
            _context.Affectations.Remove(a); await _context.SaveChangesAsync(); return true;
        }

        public async Task<List<Affectation>> GetByBusIdAsync(int busId) =>
            await _context.Affectations.Include(a => a.Route)
                .Where(a => a.BusId == busId)
                .OrderByDescending(a => a.StartDate).ToListAsync();
    }
}
