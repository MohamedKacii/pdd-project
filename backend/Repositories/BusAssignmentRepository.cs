using Microsoft.EntityFrameworkCore;
using backend.Data;
using backend.Models;

namespace backend.Repositories
{
    public interface IBusAssignmentRepository
    {
        Task<List<BusAssignment>> GetAllAsync();
        Task<BusAssignment?> GetByIdAsync(int id);
        Task<BusAssignment> CreateAsync(BusAssignment assignment);
        Task<BusAssignment> UpdateAsync(BusAssignment assignment);
        Task<bool> DeleteAsync(int id);
        Task<List<BusAssignment>> GetByBusIdAsync(int busId);
    }

    public class BusAssignmentRepository : IBusAssignmentRepository
    {
        private readonly AppDbContext _context;

        public BusAssignmentRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<List<BusAssignment>> GetAllAsync()
        {
            return await _context.BusAssignments
                .Include(ba => ba.Bus)
                .Include(ba => ba.Route)
                .OrderByDescending(ba => ba.StartDate)
                .ToListAsync();
        }

        public async Task<BusAssignment?> GetByIdAsync(int id)
        {
            return await _context.BusAssignments
                .Include(ba => ba.Bus)
                .Include(ba => ba.Route)
                .FirstOrDefaultAsync(ba => ba.Id == id);
        }

        public async Task<BusAssignment> CreateAsync(BusAssignment assignment)
        {
            _context.BusAssignments.Add(assignment);
            await _context.SaveChangesAsync();
            return assignment;
        }

        public async Task<BusAssignment> UpdateAsync(BusAssignment assignment)
        {
            _context.BusAssignments.Update(assignment);
            await _context.SaveChangesAsync();
            return assignment;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var assignment = await _context.BusAssignments.FindAsync(id);
            if (assignment == null) return false;
            _context.BusAssignments.Remove(assignment);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<List<BusAssignment>> GetByBusIdAsync(int busId)
        {
            return await _context.BusAssignments
                .Include(ba => ba.Route)
                .Where(ba => ba.BusId == busId)
                .OrderByDescending(ba => ba.StartDate)
                .ToListAsync();
        }
    }
}
