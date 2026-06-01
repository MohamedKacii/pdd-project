using backend.Models;
using backend.DTOs;
using backend.Repositories;
using Route = backend.Models.Route;

namespace backend.Services
{
    public interface IRouteService
    {
        Task<List<RouteResponse>> GetAllAsync();
        Task<RouteResponse?> GetByIdAsync(int id);
        Task<RouteResponse> CreateAsync(CreateRouteRequest req);
        Task<RouteResponse?> UpdateAsync(int id, UpdateRouteRequest req);
        Task<bool> DeleteAsync(int id);
        Task<List<RouteStopResponse>> GetStopsAsync(int routeId);
        Task<List<StudentSubscriptionResponse>> GetActiveSubscriptionsAsync(int routeId);
    }

    public class RouteService : IRouteService
    {
        private readonly IRouteRepository _repo;
        public RouteService(IRouteRepository repo) { _repo = repo; }

        public async Task<List<RouteResponse>> GetAllAsync()
        {
            var routes = await _repo.GetAllAsync();
            return routes.Select(MapToResponse).ToList();
        }

        public async Task<RouteResponse?> GetByIdAsync(int id)
        {
            var r = await _repo.GetByIdAsync(id);
            return r == null ? null : MapToResponse(r);
        }

        public async Task<RouteResponse> CreateAsync(CreateRouteRequest req)
        {
            var route = new Route { Code = req.Code, Name = req.Name, DeparturePoint = req.DeparturePoint, ArrivalPoint = req.ArrivalPoint };
            var created = await _repo.CreateAsync(route);
            return MapToResponse(created);
        }

        public async Task<RouteResponse?> UpdateAsync(int id, UpdateRouteRequest req)
        {
            var r = await _repo.GetByIdAsync(id);
            if (r == null) return null;
            r.Code = req.Code; r.Name = req.Name; r.DeparturePoint = req.DeparturePoint; r.ArrivalPoint = req.ArrivalPoint;
            await _repo.UpdateAsync(r);
            return MapToResponse(r);
        }

        public async Task<bool> DeleteAsync(int id) => await _repo.DeleteAsync(id);

        public async Task<List<RouteStopResponse>> GetStopsAsync(int routeId)
        {
            var stops = await _repo.GetStopsAsync(routeId);
            return stops.Select(rs => new RouteStopResponse
            {
                Id = rs.Id, RouteId = rs.RouteId, RouteName = rs.Route?.Name ?? "",
                StopId = rs.StopId, StopName = rs.Stop?.Name ?? "", StopOrder = rs.StopOrder
            }).ToList();
        }

        public async Task<List<StudentSubscriptionResponse>> GetActiveSubscriptionsAsync(int routeId)
        {
            var subs = await _repo.GetActiveSubscriptionsAsync(routeId);
            return subs.Select(ss => new StudentSubscriptionResponse
            {
                Id = ss.Id,
                StudentId = ss.StudentId,
                StudentName = $"{ss.Student?.User?.FirstName} {ss.Student?.User?.LastName}",
                AffectationId = ss.AffectationId,
                RouteId = ss.Affectation?.RouteId ?? 0,
                RouteName = ss.Affectation?.Route?.Name ?? "",
                StartDate = ss.StartDate,
                EndDate = ss.EndDate,
                IsActive = ss.IsActive
            }).ToList();
        }

        private static RouteResponse MapToResponse(Route r) => new()
        {
            Id = r.Id, Code = r.Code, Name = r.Name, DeparturePoint = r.DeparturePoint, ArrivalPoint = r.ArrivalPoint,
            StopCount = r.RouteStops?.Count ?? 0,
            ActiveSubscriptionCount = r.Affectations?.Sum(a => a.Subscriptions?.Count(s => s.IsActive) ?? 0) ?? 0,
            RouteStops = r.RouteStops?.OrderBy(rs => rs.StopOrder).Select(rs => new RouteStopInfo { StopId = rs.StopId, StopOrder = rs.StopOrder }).ToList() ?? new()
        };
    }
}
