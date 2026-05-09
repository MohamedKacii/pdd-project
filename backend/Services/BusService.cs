using backend.Models;
using backend.DTOs;
using backend.Repositories;

namespace backend.Services
{
    public interface IBusService
    {
        Task<List<BusResponse>> GetAllAsync();
        Task<BusResponse?> GetByIdAsync(int id);
        Task<BusResponse> CreateAsync(CreateBusRequest req);
        Task<BusResponse?> UpdateAsync(int id, UpdateBusRequest req);
        Task<bool> DeleteAsync(int id);
        Task<BusAssignmentResponse?> GetCurrentAssignmentAsync(int busId);
    }

    public class BusService : IBusService
    {
        private readonly IBusRepository _repo;
        public BusService(IBusRepository repo) { _repo = repo; }

        public async Task<List<BusResponse>> GetAllAsync()
        {
            var buses = await _repo.GetAllAsync();
            var result = new List<BusResponse>();
            foreach (var b in buses)
            {
                var resp = MapToResponse(b);
                var assignment = await _repo.GetCurrentAssignmentAsync(b.Id);
                if (assignment != null)
                    resp.CurrentAssignment = MapAssignment(assignment);
                result.Add(resp);
            }
            return result;
        }

        public async Task<BusResponse?> GetByIdAsync(int id)
        {
            var b = await _repo.GetByIdAsync(id);
            if (b == null) return null;
            var resp = MapToResponse(b);
            var assignment = await _repo.GetCurrentAssignmentAsync(id);
            if (assignment != null) resp.CurrentAssignment = MapAssignment(assignment);
            return resp;
        }

        public async Task<BusResponse> CreateAsync(CreateBusRequest req)
        {
            if (!Enum.TryParse<BusStatus>(req.Status, true, out var status))
                throw new ArgumentException("Statut invalide. Utilisez EN_SERVICE ou HORS_SERVICE.");
            var bus = new Bus { LicensePlate = req.LicensePlate, Brand = req.Brand, MaxCapacity = req.MaxCapacity, Status = status };
            var created = await _repo.CreateAsync(bus);
            return MapToResponse(created);
        }

        public async Task<BusResponse?> UpdateAsync(int id, UpdateBusRequest req)
        {
            var b = await _repo.GetByIdAsync(id);
            if (b == null) return null;
            if (!Enum.TryParse<BusStatus>(req.Status, true, out var status))
                throw new ArgumentException("Statut invalide.");
            b.LicensePlate = req.LicensePlate; b.Brand = req.Brand; b.MaxCapacity = req.MaxCapacity; b.Status = status;
            await _repo.UpdateAsync(b);
            return MapToResponse(b);
        }

        public async Task<bool> DeleteAsync(int id) => await _repo.DeleteAsync(id);

        public async Task<BusAssignmentResponse?> GetCurrentAssignmentAsync(int busId)
        {
            var a = await _repo.GetCurrentAssignmentAsync(busId);
            return a == null ? null : MapAssignment(a);
        }

        private static BusResponse MapToResponse(Bus b) => new()
        { Id = b.Id, LicensePlate = b.LicensePlate, Brand = b.Brand, MaxCapacity = b.MaxCapacity, Status = b.Status.ToString() };

        private static BusAssignmentResponse MapAssignment(BusAssignment a) => new()
        {
            Id = a.Id, BusId = a.BusId, BusLicensePlate = a.Bus?.LicensePlate ?? "",
            RouteId = a.RouteId, RouteName = a.Route?.Name ?? "",
            StartDate = a.StartDate, EndDate = a.EndDate, Status = a.Status.ToString()
        };
    }
}
