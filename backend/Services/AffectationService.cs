using backend.Models;
using backend.DTOs;
using backend.Repositories;

namespace backend.Services
{
    public interface IAffectationService
    {
        Task<List<AffectationResponse>> GetAllAsync(bool includeArchived = false);
        Task<AffectationResponse?> GetByIdAsync(int id);
        Task<List<AffectationResponse>> GetHistoryAsync();
        Task<List<AffectationResponse>> GetByRouteIdAsync(int routeId);
        Task<AffectationResponse> CreateAsync(CreateAffectationRequest req);
        /// <summary>
        /// Update: archives the current record and creates a new one with updated data.
        /// </summary>
        Task<AffectationResponse> UpdateAsync(int id, UpdateAffectationRequest req);
        Task<AffectationResponse?> ArchiveAsync(int id, string reason);
        Task<bool> DeleteAsync(int id);
    }

    public class AffectationService : IAffectationService
    {
        private readonly IAffectationRepository _repo;

        public AffectationService(IAffectationRepository repo) { _repo = repo; }

        public async Task<List<AffectationResponse>> GetAllAsync(bool includeArchived = false)
        {
            var list = await _repo.GetAllAsync(includeArchived);
            return list.Select(MapToResponse).ToList();
        }

        public async Task<AffectationResponse?> GetByIdAsync(int id)
        {
            var a = await _repo.GetByIdAsync(id);
            return a == null ? null : MapToResponse(a);
        }

        public async Task<List<AffectationResponse>> GetHistoryAsync()
        {
            var archived = await _repo.GetArchivedAsync();
            return archived.Select(MapToResponse).ToList();
        }

        public async Task<List<AffectationResponse>> GetByRouteIdAsync(int routeId)
        {
            var list = await _repo.GetByRouteIdAsync(routeId);
            return list.Select(MapToResponse).ToList();
        }

        public async Task<AffectationResponse> CreateAsync(CreateAffectationRequest req)
        {
            var a = new Affectation
            {
                BusId = req.BusId,
                DriverId = req.DriverId,
                RouteId = req.RouteId,
                ScheduleId = req.ScheduleId,
                StartDate = req.StartDate,
                EndDate = req.EndDate,
                IsArchived = false
            };
            var created = await _repo.CreateAsync(a);
            return MapToResponse(created);
        }

        public async Task<AffectationResponse> UpdateAsync(int id, UpdateAffectationRequest req)
        {
            // 1. Archive the existing record
            var existing = await _repo.GetByIdAsync(id);
            if (existing == null) throw new KeyNotFoundException($"Affectation {id} introuvable.");

            existing.IsArchived = true;
            existing.ArchivedAt = DateTime.UtcNow;
            existing.ArchiveReason = req.ArchiveReason;
            existing.EndDate = DateTime.UtcNow;
            await _repo.UpdateAsync(existing);

            // 2. Create the new affectation
            var newAff = new Affectation
            {
                BusId = req.BusId,
                DriverId = req.DriverId,
                RouteId = req.RouteId,
                ScheduleId = req.ScheduleId,
                StartDate = req.StartDate,
                EndDate = req.EndDate,
                IsArchived = false
            };
            var created = await _repo.CreateAsync(newAff);
            return MapToResponse(created);
        }

        public async Task<AffectationResponse?> ArchiveAsync(int id, string reason)
        {
            var a = await _repo.GetByIdAsync(id);
            if (a == null) return null;

            a.IsArchived = true;
            a.ArchivedAt = DateTime.UtcNow;
            a.ArchiveReason = reason;
            a.EndDate = DateTime.UtcNow;
            await _repo.UpdateAsync(a);
            return MapToResponse(a);
        }

        public async Task<bool> DeleteAsync(int id)
        {
            // Only allow hard-delete if no subscriptions and no trips
            var a = await _repo.GetByIdAsync(id);
            if (a == null) return false;
            if (a.Subscriptions.Any()) throw new InvalidOperationException("Impossible de supprimer une affectation avec des abonnements.");
            if (a.Trips.Any()) throw new InvalidOperationException("Impossible de supprimer une affectation avec des trajets.");
            return await _repo.DeleteAsync(id);
        }

        private static AffectationResponse MapToResponse(Affectation a) => new()
        {
            Id = a.Id,
            BusId = a.BusId,
            BusLicensePlate = a.Bus?.LicensePlate ?? "",
            BusBrand = a.Bus?.Brand ?? "",
            DriverId = a.DriverId,
            DriverName = a.Driver?.User != null ? $"{a.Driver.User.FirstName} {a.Driver.User.LastName}" : "",
            DriverLicense = a.Driver?.LicenseNumber ?? "",
            RouteId = a.RouteId,
            RouteName = a.Route?.Name ?? "",
            RouteCode = a.Route?.Code ?? "",
            ScheduleId = a.ScheduleId,
            ScheduleDayOfWeek = a.Schedule?.DayOfWeek ?? "",
            DepartureTime = a.Schedule?.DepartureTime ?? TimeSpan.Zero,
            ArrivalTime = a.Schedule?.ArrivalTime ?? TimeSpan.Zero,
            StartDate = a.StartDate,
            EndDate = a.EndDate,
            IsArchived = a.IsArchived,
            ArchivedAt = a.ArchivedAt,
            ArchiveReason = a.ArchiveReason,
            TripCount = a.Trips?.Count ?? 0,
            SubscriptionCount = a.Subscriptions?.Count ?? 0
        };
    }
}
