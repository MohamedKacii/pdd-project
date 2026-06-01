using Microsoft.EntityFrameworkCore;
using backend.Data;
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
        Task<StudentSubscriptionResponse?> ApproveAsync(int id);
        Task<StudentSubscriptionResponse?> RejectAsync(int id);
    }

    public class StudentSubscriptionService : IStudentSubscriptionService
    {
        private readonly IStudentSubscriptionRepository _repo;
        private readonly AppDbContext _context;
        public StudentSubscriptionService(IStudentSubscriptionRepository repo, AppDbContext context)
        {
            _repo = repo;
            _context = context;
        }

        public async Task<List<StudentSubscriptionResponse>> GetAllAsync() =>
            (await _repo.GetAllAsync()).Select(MapToResponse).ToList();

        public async Task<StudentSubscriptionResponse?> GetByIdAsync(int id)
        {
            var s = await _repo.GetByIdAsync(id);
            return s == null ? null : MapToResponse(s);
        }

        public async Task<StudentSubscriptionResponse> CreateAsync(CreateStudentSubscriptionRequest req)
        {
            // Resolve affectation: prefer AffectationId; fall back to RouteId auto-resolve
            int affectationId = req.AffectationId;
            if (affectationId == 0 && req.RouteId != 0)
            {
                var affectation = await _context.Affectations
                    .Where(a => a.RouteId == req.RouteId && !a.IsArchived)
                    .OrderByDescending(a => a.StartDate)
                    .FirstOrDefaultAsync();
                if (affectation == null)
                    throw new InvalidOperationException("Aucune affectation active n'existe pour cette ligne. Contactez l'administration.");
                affectationId = affectation.Id;
            }
            if (affectationId == 0)
                throw new InvalidOperationException("Ligne ou affectation invalide.");

            var sub = new StudentSubscription
            {
                StudentId = req.StudentId,
                AffectationId = affectationId,
                StartDate = req.StartDate,
                EndDate = req.EndDate,
                IsActive = false,
                Status = "PENDING"
            };
            await _repo.CreateAsync(sub);
            var created = await _repo.GetByIdAsync(sub.Id);
            return MapToResponse(created!);
        }

        public async Task<StudentSubscriptionResponse?> UpdateAsync(int id, UpdateStudentSubscriptionRequest req)
        {
            var s = await _repo.GetByIdAsync(id);
            if (s == null) return null;
            s.StudentId = req.StudentId;
            s.AffectationId = req.AffectationId;
            s.StartDate = req.StartDate;
            s.EndDate = req.EndDate;
            await _repo.UpdateAsync(s);
            return MapToResponse(s);
        }

        public async Task<bool> DeleteAsync(int id) => await _repo.DeleteAsync(id);

        public async Task<List<StudentSubscriptionResponse>> GetByStudentIdAsync(int studentId) =>
            (await _repo.GetByStudentIdAsync(studentId)).Select(MapToResponse).ToList();

        // Admin: approve → ACTIVE
        public async Task<StudentSubscriptionResponse?> ApproveAsync(int id)
        {
            var s = await _repo.GetByIdAsync(id);
            if (s == null) return null;
            s.IsActive = true;
            s.Status = "ACTIVE";
            await _repo.UpdateAsync(s);
            return MapToResponse(s);
        }

        // Admin: reject → REJECTED
        public async Task<StudentSubscriptionResponse?> RejectAsync(int id)
        {
            var s = await _repo.GetByIdAsync(id);
            if (s == null) return null;
            s.IsActive = false;
            s.Status = "REJECTED";
            await _repo.UpdateAsync(s);
            return MapToResponse(s);
        }

        // Admin: manually activate (legacy)
        public async Task<StudentSubscriptionResponse?> ActivateAsync(int id)
        {
            var s = await _repo.GetByIdAsync(id);
            if (s == null) return null;
            var active = await _repo.GetActiveByStudentIdAsync(s.StudentId);
            if (active != null && active.Id != id)
                throw new InvalidOperationException("L'étudiant possède déjà un abonnement actif.");
            s.IsActive = true;
            s.Status = "ACTIVE";
            await _repo.UpdateAsync(s);
            return MapToResponse(s);
        }

        // Admin: manually deactivate
        public async Task<StudentSubscriptionResponse?> DeactivateAsync(int id)
        {
            var s = await _repo.GetByIdAsync(id);
            if (s == null) return null;
            s.IsActive = false;
            s.Status = "INACTIVE";
            await _repo.UpdateAsync(s);
            return MapToResponse(s);
        }

        private static StudentSubscriptionResponse MapToResponse(StudentSubscription s) => new()
        {
            Id = s.Id,
            StudentId = s.StudentId,
            StudentName = s.Student?.User != null ? $"{s.Student.User.FirstName} {s.Student.User.LastName}" : "",
            AffectationId = s.AffectationId,
            RouteId = s.Affectation?.RouteId ?? 0,
            RouteName = s.Affectation?.Route?.Name ?? "",
            RouteCode = s.Affectation?.Route?.Code ?? "",
            BusLicensePlate = s.Affectation?.Bus?.LicensePlate ?? "",
            DriverName = s.Affectation?.Driver?.User != null
                ? $"{s.Affectation.Driver.User.FirstName} {s.Affectation.Driver.User.LastName}"
                : "",
            StartDate = s.StartDate,
            EndDate = s.EndDate,
            IsActive = s.IsActive,
            Status = s.Status
        };
    }
}
