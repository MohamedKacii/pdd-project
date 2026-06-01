using backend.Models;
using backend.DTOs;
using backend.Repositories;

namespace backend.Services
{
    // Kept for backward compat (old /api/bus-assignments endpoint)
    // New code should use IAffectationService at /api/affectations
    public interface IBusAssignmentService
    {
        Task<List<BusAssignmentResponse>> GetAllAsync();
        Task<BusAssignmentResponse?> GetByIdAsync(int id);
        Task<BusAssignmentResponse> CreateAsync(CreateBusAssignmentRequest req);
        Task<BusAssignmentResponse?> UpdateAsync(int id, UpdateBusAssignmentRequest req);
        Task<bool> DeleteAsync(int id);
        Task<List<BusAssignmentResponse>> GetByBusIdAsync(int busId);
    }

    public class BusAssignmentService : IBusAssignmentService
    {
        private readonly IAffectationRepository _repo;
        private readonly IBusRepository _busRepo;

        public BusAssignmentService(IAffectationRepository repo, IBusRepository busRepo)
        { _repo = repo; _busRepo = busRepo; }

        public async Task<List<BusAssignmentResponse>> GetAllAsync() =>
            (await _repo.GetAllAsync(false)).Select(MapToResponse).ToList();

        public async Task<BusAssignmentResponse?> GetByIdAsync(int id)
        {
            var a = await _repo.GetByIdAsync(id);
            return a == null ? null : MapToResponse(a);
        }

        public async Task<BusAssignmentResponse> CreateAsync(CreateBusAssignmentRequest req)
        {
            var bus = await _busRepo.GetByIdAsync(req.BusId);
            if (bus == null) throw new KeyNotFoundException("Bus introuvable.");
            if (bus.Status == BusStatus.HORS_SERVICE)
                throw new InvalidOperationException("Un bus HORS_SERVICE ne peut pas être affecté à une ligne.");

            // For legacy requests without DriverId/ScheduleId, default to 0
            // (These should not be used — use /api/affectations instead)
            var affectation = new Affectation
            {
                BusId = req.BusId,
                RouteId = req.RouteId,
                DriverId = 0,    // legacy: must be set via new endpoint
                ScheduleId = 0,  // legacy: must be set via new endpoint
                StartDate = req.StartDate,
                EndDate = req.EndDate,
                IsArchived = false
            };
            var created = await _repo.CreateAsync(affectation);
            return MapToResponse(created);
        }

        public async Task<BusAssignmentResponse?> UpdateAsync(int id, UpdateBusAssignmentRequest req)
        {
            var a = await _repo.GetByIdAsync(id);
            if (a == null) return null;
            a.BusId = req.BusId;
            a.RouteId = req.RouteId;
            a.StartDate = req.StartDate;
            a.EndDate = req.EndDate;
            await _repo.UpdateAsync(a);
            return MapToResponse(a);
        }

        public async Task<bool> DeleteAsync(int id) => await _repo.DeleteAsync(id);

        public async Task<List<BusAssignmentResponse>> GetByBusIdAsync(int busId) =>
            (await _repo.GetByRouteIdAsync(busId)).Select(MapToResponse).ToList();

        private static BusAssignmentResponse MapToResponse(Affectation a) => new()
        {
            Id = a.Id,
            BusId = a.BusId,
            BusLicensePlate = a.Bus?.LicensePlate ?? "",
            RouteId = a.RouteId,
            RouteName = a.Route?.Name ?? "",
            StartDate = a.StartDate,
            EndDate = a.EndDate ?? DateTime.MaxValue,
            Status = a.IsArchived ? "ARCHIVED" : "ACTIVE"
        };
    }
}
