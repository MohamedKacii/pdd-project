using backend.Models;
using backend.DTOs;
using backend.Repositories;

namespace backend.Services
{
    public interface IScheduleService
    {
        Task<List<ScheduleResponse>> GetAllAsync();
        Task<ScheduleResponse?> GetByIdAsync(int id);
        Task<ScheduleResponse> CreateAsync(CreateScheduleRequest req);
        Task<ScheduleResponse?> UpdateAsync(int id, UpdateScheduleRequest req);
        Task<bool> DeleteAsync(int id);
    }

    public class ScheduleService : IScheduleService
    {
        private readonly IScheduleRepository _repo;
        public ScheduleService(IScheduleRepository repo) { _repo = repo; }

        public async Task<List<ScheduleResponse>> GetAllAsync() =>
            (await _repo.GetAllAsync()).Select(MapToResponse).ToList();

        public async Task<ScheduleResponse?> GetByIdAsync(int id)
        {
            var s = await _repo.GetByIdAsync(id);
            return s == null ? null : MapToResponse(s);
        }

        public async Task<ScheduleResponse> CreateAsync(CreateScheduleRequest req)
        {
            var schedule = new Schedule
            {
                RouteId = req.RouteId, DayOfWeek = req.DayOfWeek,
                DepartureTime = TimeSpan.Parse(req.DepartureTime), ArrivalTime = TimeSpan.Parse(req.ArrivalTime)
            };
            await _repo.CreateAsync(schedule);
            var created = await _repo.GetByIdAsync(schedule.Id);
            return MapToResponse(created!);
        }

        public async Task<ScheduleResponse?> UpdateAsync(int id, UpdateScheduleRequest req)
        {
            var s = await _repo.GetByIdAsync(id);
            if (s == null) return null;
            s.RouteId = req.RouteId; s.DayOfWeek = req.DayOfWeek;
            s.DepartureTime = TimeSpan.Parse(req.DepartureTime); s.ArrivalTime = TimeSpan.Parse(req.ArrivalTime);
            await _repo.UpdateAsync(s);
            return MapToResponse(s);
        }

        public async Task<bool> DeleteAsync(int id) => await _repo.DeleteAsync(id);

        private static ScheduleResponse MapToResponse(Schedule s) => new()
        {
            Id = s.Id, RouteId = s.RouteId, RouteName = s.Route?.Name ?? "",
            DayOfWeek = s.DayOfWeek, DepartureTime = s.DepartureTime.ToString(@"hh\:mm"),
            ArrivalTime = s.ArrivalTime.ToString(@"hh\:mm")
        };
    }
}
