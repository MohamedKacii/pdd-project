using backend.Models;
using backend.DTOs;
using backend.Repositories;

namespace backend.Services
{
    public interface IStudentSubscriptionService
    {
        Task<List<StudentSubscriptionResponse>> GetAllAsync();
        Task<StudentSubscriptionResponse?> GetByIdAsync(int id);
        Task<StudentSubscriptionResponse> CreateAsync(CreateStudentSubscriptionRequest req);
        Task<StudentSubscriptionResponse?> UpdateAsync(int id, UpdateStudentSubscriptionRequest req);
        Task<bool> DeleteAsync(int id);
        Task<List<StudentSubscriptionResponse>> GetByStudentIdAsync(int studentId);
        Task<StudentSubscriptionResponse?> ActivateAsync(int id);
        Task<StudentSubscriptionResponse?> DeactivateAsync(int id);
    }

    public class StudentSubscriptionService : IStudentSubscriptionService
    {
        private readonly IStudentSubscriptionRepository _repo;

        public StudentSubscriptionService(IStudentSubscriptionRepository repo) { _repo = repo; }

        public async Task<List<StudentSubscriptionResponse>> GetAllAsync()
        {
            var subs = await _repo.GetAllAsync();
            DeactivateExpired(subs);
            return subs.Select(MapToResponse).ToList();
        }

        public async Task<StudentSubscriptionResponse?> GetByIdAsync(int id)
        {
            var s = await _repo.GetByIdAsync(id);
            if (s == null) return null;
            await CheckAndDeactivateExpired(s);
            return MapToResponse(s);
        }

        public async Task<StudentSubscriptionResponse> CreateAsync(CreateStudentSubscriptionRequest req)
        {
            // Business rule: only one active subscription per student
            var active = await _repo.GetActiveByStudentIdAsync(req.StudentId);
            if (active != null)
                throw new InvalidOperationException("L'étudiant possède déjà un abonnement actif. Désactivez-le d'abord.");

            var sub = new StudentSubscription
            {
                StudentId = req.StudentId, RouteId = req.RouteId,
                StartDate = req.StartDate, EndDate = req.EndDate, IsActive = true
            };
            await _repo.CreateAsync(sub);
            var created = await _repo.GetByIdAsync(sub.Id);
            return MapToResponse(created!);
        }

        public async Task<StudentSubscriptionResponse?> UpdateAsync(int id, UpdateStudentSubscriptionRequest req)
        {
            var s = await _repo.GetByIdAsync(id);
            if (s == null) return null;
            s.StudentId = req.StudentId; s.RouteId = req.RouteId;
            s.StartDate = req.StartDate; s.EndDate = req.EndDate;
            await _repo.UpdateAsync(s);
            return MapToResponse(s);
        }

        public async Task<bool> DeleteAsync(int id) => await _repo.DeleteAsync(id);

        public async Task<List<StudentSubscriptionResponse>> GetByStudentIdAsync(int studentId) =>
            (await _repo.GetByStudentIdAsync(studentId)).Select(MapToResponse).ToList();

        public async Task<StudentSubscriptionResponse?> ActivateAsync(int id)
        {
            var s = await _repo.GetByIdAsync(id);
            if (s == null) return null;

            // Business rule: only one active at a time
            var active = await _repo.GetActiveByStudentIdAsync(s.StudentId);
            if (active != null && active.Id != id)
                throw new InvalidOperationException("L'étudiant possède déjà un abonnement actif.");

            s.IsActive = true;
            await _repo.UpdateAsync(s);
            return MapToResponse(s);
        }

        public async Task<StudentSubscriptionResponse?> DeactivateAsync(int id)
        {
            var s = await _repo.GetByIdAsync(id);
            if (s == null) return null;
            s.IsActive = false;
            await _repo.UpdateAsync(s);
            return MapToResponse(s);
        }

        private async Task CheckAndDeactivateExpired(StudentSubscription s)
        {
            if (s.IsActive && s.EndDate.Date < DateTime.UtcNow.Date)
            {
                s.IsActive = false;
                await _repo.UpdateAsync(s);
            }
        }

        private void DeactivateExpired(List<StudentSubscription> subs)
        {
            foreach (var s in subs.Where(s => s.IsActive && s.EndDate.Date < DateTime.UtcNow.Date))
                s.IsActive = false;
        }

        private static StudentSubscriptionResponse MapToResponse(StudentSubscription s) => new()
        {
            Id = s.Id, StudentId = s.StudentId,
            StudentName = s.Student?.User != null ? $"{s.Student.User.FirstName} {s.Student.User.LastName}" : "",
            RouteId = s.RouteId, RouteName = s.Route?.Name ?? "",
            StartDate = s.StartDate, EndDate = s.EndDate, IsActive = s.IsActive
        };
    }
}
