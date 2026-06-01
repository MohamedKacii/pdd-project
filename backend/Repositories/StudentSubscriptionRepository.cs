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
        public StudentSubscriptionRepository(AppDbContext context) { _context = context; }

        private IQueryable<StudentSubscription> WithIncludes() =>
            _context.StudentSubscriptions
                .Include(ss => ss.Student).ThenInclude(s => s.User)
                .Include(ss => ss.Affectation).ThenInclude(a => a.Route)
                .Include(ss => ss.Affectation).ThenInclude(a => a.Bus)
                .Include(ss => ss.Affectation).ThenInclude(a => a.Driver).ThenInclude(d => d.User)
                .Include(ss => ss.Affectation).ThenInclude(a => a.Schedule);

        public async Task<List<StudentSubscription>> GetAllAsync() =>
            await WithIncludes().OrderByDescending(ss => ss.StartDate).ToListAsync();

        public async Task<StudentSubscription?> GetByIdAsync(int id) =>
            await WithIncludes().FirstOrDefaultAsync(ss => ss.Id == id);

        public async Task<StudentSubscription> CreateAsync(StudentSubscription subscription)
        {
            _context.StudentSubscriptions.Add(subscription);
            await _context.SaveChangesAsync();
            return (await GetByIdAsync(subscription.Id))!;
        }

        public async Task<StudentSubscription> UpdateAsync(StudentSubscription subscription)
        {
            _context.StudentSubscriptions.Update(subscription);
            await _context.SaveChangesAsync();
            return subscription;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var sub = await _context.StudentSubscriptions.FindAsync(id);
            if (sub == null) return false;
            _context.StudentSubscriptions.Remove(sub);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<List<StudentSubscription>> GetByStudentIdAsync(int studentId) =>
            await WithIncludes()
                .Where(ss => ss.StudentId == studentId)
                .OrderByDescending(ss => ss.StartDate)
                .ToListAsync();

        public async Task<StudentSubscription?> GetActiveByStudentIdAsync(int studentId) =>
            await _context.StudentSubscriptions
                .FirstOrDefaultAsync(ss => ss.StudentId == studentId && ss.IsActive);
    }
}
