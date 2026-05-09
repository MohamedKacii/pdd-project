using Microsoft.EntityFrameworkCore;
using backend.Data;
using backend.Models;

namespace backend.Repositories
{
    public interface IStopRepository
    {
        Task<List<Stop>> GetAllAsync();
        Task<Stop?> GetByIdAsync(int id);
        Task<Stop> CreateAsync(Stop stop);
        Task<Stop> UpdateAsync(Stop stop);
        Task<bool> DeleteAsync(int id);
    }

    public class StopRepository : IStopRepository
    {
        private readonly AppDbContext _context;

        public StopRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<List<Stop>> GetAllAsync()
        {
            return await _context.Stops.OrderBy(s => s.Id).ToListAsync();
        }

        public async Task<Stop?> GetByIdAsync(int id)
        {
            return await _context.Stops.FindAsync(id);
        }

        public async Task<Stop> CreateAsync(Stop stop)
        {
            _context.Stops.Add(stop);
            await _context.SaveChangesAsync();
            return stop;
        }

        public async Task<Stop> UpdateAsync(Stop stop)
        {
            _context.Stops.Update(stop);
            await _context.SaveChangesAsync();
            return stop;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var stop = await _context.Stops.FindAsync(id);
            if (stop == null) return false;
            _context.Stops.Remove(stop);
            await _context.SaveChangesAsync();
            return true;
        }
    }
}
