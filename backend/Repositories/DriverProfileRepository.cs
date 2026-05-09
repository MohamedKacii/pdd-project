using Microsoft.EntityFrameworkCore;
using backend.Data;
using backend.Models;

namespace backend.Repositories
{
    public interface IDriverProfileRepository
    {
        Task<List<DriverProfile>> GetAllAsync();
        Task<DriverProfile?> GetByUserIdAsync(int userId);
        Task<DriverProfile> CreateAsync(DriverProfile profile);
        Task<DriverProfile> UpdateAsync(DriverProfile profile);
        Task<bool> DeleteAsync(int userId);
    }

    public class DriverProfileRepository : IDriverProfileRepository
    {
        private readonly AppDbContext _context;

        public DriverProfileRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<List<DriverProfile>> GetAllAsync()
        {
            return await _context.DriverProfiles
                .Include(dp => dp.User)
                .OrderBy(dp => dp.UserId)
                .ToListAsync();
        }

        public async Task<DriverProfile?> GetByUserIdAsync(int userId)
        {
            return await _context.DriverProfiles
                .Include(dp => dp.User)
                .FirstOrDefaultAsync(dp => dp.UserId == userId);
        }

        public async Task<DriverProfile> CreateAsync(DriverProfile profile)
        {
            _context.DriverProfiles.Add(profile);
            await _context.SaveChangesAsync();
            return profile;
        }

        public async Task<DriverProfile> UpdateAsync(DriverProfile profile)
        {
            _context.DriverProfiles.Update(profile);
            await _context.SaveChangesAsync();
            return profile;
        }

        public async Task<bool> DeleteAsync(int userId)
        {
            var profile = await _context.DriverProfiles.FindAsync(userId);
            if (profile == null) return false;
            _context.DriverProfiles.Remove(profile);
            await _context.SaveChangesAsync();
            return true;
        }
    }
}
