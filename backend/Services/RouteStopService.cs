using backend.Models;
using backend.DTOs;
using backend.Repositories;

namespace backend.Services
{
    public interface IRouteStopService
    {
        Task<List<RouteStopResponse>> GetAllAsync();
        Task<RouteStopResponse?> GetByIdAsync(int id);
        Task<RouteStopResponse> CreateAsync(CreateRouteStopRequest req);
        Task<RouteStopResponse?> UpdateAsync(int id, UpdateRouteStopRequest req);
        Task<bool> DeleteAsync(int id);
    }

    public class RouteStopService : IRouteStopService
    {
        private readonly IRouteStopRepository _repo;
        public RouteStopService(IRouteStopRepository repo) { _repo = repo; }

        public async Task<List<RouteStopResponse>> GetAllAsync() =>
            (await _repo.GetAllAsync()).Select(MapToResponse).ToList();

        public async Task<RouteStopResponse?> GetByIdAsync(int id)
        {
            var rs = await _repo.GetByIdAsync(id);
            return rs == null ? null : MapToResponse(rs);
        }

        public async Task<RouteStopResponse> CreateAsync(CreateRouteStopRequest req)
        {
            var rs = new RouteStop { RouteId = req.RouteId, StopId = req.StopId, StopOrder = req.StopOrder };
            await _repo.CreateAsync(rs);
            var created = await _repo.GetByIdAsync(rs.Id);
            return MapToResponse(created!);
        }

        public async Task<RouteStopResponse?> UpdateAsync(int id, UpdateRouteStopRequest req)
        {
            var rs = await _repo.GetByIdAsync(id);
            if (rs == null) return null;
            rs.RouteId = req.RouteId; rs.StopId = req.StopId; rs.StopOrder = req.StopOrder;
            await _repo.UpdateAsync(rs);
            return MapToResponse(rs);
        }

        public async Task<bool> DeleteAsync(int id) => await _repo.DeleteAsync(id);

        private static RouteStopResponse MapToResponse(RouteStop rs) => new()
        {
            Id = rs.Id, RouteId = rs.RouteId, RouteName = rs.Route?.Name ?? "",
            StopId = rs.StopId, StopName = rs.Stop?.Name ?? "", StopOrder = rs.StopOrder
        };
    }
}
