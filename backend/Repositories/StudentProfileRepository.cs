using Microsoft.EntityFrameworkCore;
using backend.Data;
using backend.Models;

namespace backend.Repositories
{
    public interface IStudentProfileRepository
    {
        Task<List<StudentProfile>> GetAllAsync();
        Task<StudentProfile?> GetByUserIdAsync(int userId);
        Task<StudentProfile> CreateAsync(StudentProfile profile);
        Task<StudentProfile> UpdateAsync(StudentProfile profile);
        Task<bool> DeleteAsync(int userId);
    }

    public class StudentProfileRepository : IStudentProfileRepository
    {
        private readonly AppDbContext _context;

        public StudentProfileRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<List<StudentProfile>> GetAllAsync()
        {
            return await _context.StudentProfiles
                .Include(sp => sp.User)
                .OrderBy(sp => sp.UserId)
                .ToListAsync();
        }

        public async Task<StudentProfile?> GetByUserIdAsync(int userId)
        {
            return await _context.StudentProfiles
                .Include(sp => sp.User)
                .FirstOrDefaultAsync(sp => sp.UserId == userId);
        }

        public async Task<StudentProfile> CreateAsync(StudentProfile profile)
        {
            _context.StudentProfiles.Add(profile);
            await _context.SaveChangesAsync();
            return profile;
        }

        public async Task<StudentProfile> UpdateAsync(StudentProfile profile)
        {
            _context.StudentProfiles.Update(profile);
            await _context.SaveChangesAsync();
            return profile;
        }

        public async Task<bool> DeleteAsync(int userId)
        {
            var profile = await _context.StudentProfiles.FindAsync(userId);
            if (profile == null) return false;
            _context.StudentProfiles.Remove(profile);
            await _context.SaveChangesAsync();
            return true;
        }
    }
}
