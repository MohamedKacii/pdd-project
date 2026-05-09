using backend.Models;
using backend.DTOs;
using backend.Repositories;

namespace backend.Services
{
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
        private readonly IBusAssignmentRepository _repo;
        private readonly IBusRepository _busRepo;

        public BusAssignmentService(IBusAssignmentRepository repo, IBusRepository busRepo)
        { _repo = repo; _busRepo = busRepo; }

        public async Task<List<BusAssignmentResponse>> GetAllAsync() =>
            (await _repo.GetAllAsync()).Select(MapToResponse).ToList();

        public async Task<BusAssignmentResponse?> GetByIdAsync(int id)
        {
            var a = await _repo.GetByIdAsync(id);
            return a == null ? null : MapToResponse(a);
        }

        public async Task<BusAssignmentResponse> CreateAsync(CreateBusAssignmentRequest req)
        {
            // Business rule: bus HORS_SERVICE cannot be assigned
            var bus = await _busRepo.GetByIdAsync(req.BusId);
            if (bus == null) throw new KeyNotFoundException("Bus introuvable.");
            if (bus.Status == BusStatus.HORS_SERVICE)
                throw new InvalidOperationException("Un bus HORS_SERVICE ne peut pas être affecté à une ligne.");

            var assignment = new BusAssignment
            {
                BusId = req.BusId, RouteId = req.RouteId,
                StartDate = req.StartDate, EndDate = req.EndDate, Status = BusAssignmentStatus.ACTIVE
            };
            await _repo.CreateAsync(assignment);
            var created = await _repo.GetByIdAsync(assignment.Id);
            return MapToResponse(created!);
        }

        public async Task<BusAssignmentResponse?> UpdateAsync(int id, UpdateBusAssignmentRequest req)
        {
            var a = await _repo.GetByIdAsync(id);
            if (a == null) return null;
            if (!Enum.TryParse<BusAssignmentStatus>(req.Status, true, out var status))
                throw new ArgumentException("Statut invalide.");
            a.BusId = req.BusId; a.RouteId = req.RouteId;
            a.StartDate = req.StartDate; a.EndDate = req.EndDate; a.Status = status;
            await _repo.UpdateAsync(a);
            return MapToResponse(a);
        }

        public async Task<bool> DeleteAsync(int id) => await _repo.DeleteAsync(id);

        public async Task<List<BusAssignmentResponse>> GetByBusIdAsync(int busId) =>
            (await _repo.GetByBusIdAsync(busId)).Select(MapToResponse).ToList();

        private static BusAssignmentResponse MapToResponse(BusAssignment a) => new()
        {
            Id = a.Id, BusId = a.BusId, BusLicensePlate = a.Bus?.LicensePlate ?? "",
            RouteId = a.RouteId, RouteName = a.Route?.Name ?? "",
            StartDate = a.StartDate, EndDate = a.EndDate, Status = a.Status.ToString()
        };
    }
}
