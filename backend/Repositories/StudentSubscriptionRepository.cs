using Microsoft.EntityFrameworkCore;
using backend.Data;
using backend.Models;

namespace backend.Repositories
{
    public interface IStudentSubscriptionRepository
    {
        Task<List<StudentSubscription>> GetAllAsync();
        Task<StudentSubscription?> GetByIdAsync(int id);
        Task<StudentSubscription> CreateAsync(StudentSubscription subscription);
        Task<StudentSubscription> UpdateAsync(StudentSubscription subscription);
        Task<bool> DeleteAsync(int id);
        Task<List<StudentSubscription>> GetByStudentIdAsync(int studentId);
        Task<StudentSubscription?> GetActiveByStudentIdAsync(int studentId);
    }

    public class StudentSubscriptionRepository : IStudentSubscriptionRepository
    {
        private readonly AppDbContext _context;

        public StudentSubscriptionRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<List<StudentSubscription>> GetAllAsync()
        {
            return await _context.StudentSubscriptions
                .Include(ss => ss.Student).ThenInclude(s => s.User)
                .Include(ss => ss.Route)
                .OrderByDescending(ss => ss.StartDate)
                .ToListAsync();
        }

        public async Task<StudentSubscription?> GetByIdAsync(int id)
        {
            return await _context.StudentSubscriptions
                .Include(ss => ss.Student).ThenInclude(s => s.User)
                .Include(ss => ss.Route)
                .FirstOrDefaultAsync(ss => ss.Id == id);
        }

        public async Task<StudentSubscription> CreateAsync(StudentSubscription subscription)
        {
            _context.StudentSubscriptions.Add(subscription);
            await _context.SaveChangesAsync();
            return subscription;
        }

        public async Task<StudentSubscription> UpdateAsync(StudentSubscription subscription)
        {
            _context.StudentSubscriptions.Update(subscription);
            await _context.SaveChangesAsync();
            return subscription;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var subscription = await _context.StudentSubscriptions.FindAsync(id);
            if (subscription == null) return false;
            _context.StudentSubscriptions.Remove(subscription);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<List<StudentSubscription>> GetByStudentIdAsync(int studentId)
        {
            return await _context.StudentSubscriptions
                .Include(ss => ss.Route)
                .Where(ss => ss.StudentId == studentId)
                .OrderByDescending(ss => ss.StartDate)
                .ToListAsync();
        }

        public async Task<StudentSubscription?> GetActiveByStudentIdAsync(int studentId)
        {
            return await _context.StudentSubscriptions
                .FirstOrDefaultAsync(ss => ss.StudentId == studentId && ss.IsActive);
        }
    }
}
