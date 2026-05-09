using Microsoft.EntityFrameworkCore;
using backend.Data;
using backend.Models;

namespace backend.Repositories
{
    public interface IBusRepository
    {
        Task<List<Bus>> GetAllAsync();
        Task<Bus?> GetByIdAsync(int id);
        Task<Bus> CreateAsync(Bus bus);
        Task<Bus> UpdateAsync(Bus bus);
        Task<bool> DeleteAsync(int id);
        Task<BusAssignment?> GetCurrentAssignmentAsync(int busId);
    }

    public class BusRepository : IBusRepository
    {
        private readonly AppDbContext _context;

        public BusRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<List<Bus>> GetAllAsync()
        {
            return await _context.Buses.OrderBy(b => b.Id).ToListAsync();
        }

        public async Task<Bus?> GetByIdAsync(int id)
        {
            return await _context.Buses.FindAsync(id);
        }

        public async Task<Bus> CreateAsync(Bus bus)
        {
            _context.Buses.Add(bus);
            await _context.SaveChangesAsync();
            return bus;
        }

        public async Task<Bus> UpdateAsync(Bus bus)
        {
            _context.Buses.Update(bus);
            await _context.SaveChangesAsync();
            return bus;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var bus = await _context.Buses.FindAsync(id);
            if (bus == null) return false;
            _context.Buses.Remove(bus);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<BusAssignment?> GetCurrentAssignmentAsync(int busId)
        {
            return await _context.BusAssignments
                .Include(ba => ba.Route)
                .Where(ba => ba.BusId == busId && ba.Status == BusAssignmentStatus.ACTIVE)
                .OrderByDescending(ba => ba.StartDate)
                .FirstOrDefaultAsync();
        }
    }
}
