using backend.Models;
using backend.DTOs;
using backend.Repositories;

namespace backend.Services
{
    public interface IStopService
    {
        Task<List<StopResponse>> GetAllAsync();
        Task<StopResponse?> GetByIdAsync(int id);
        Task<StopResponse> CreateAsync(CreateStopRequest req);
        Task<StopResponse?> UpdateAsync(int id, UpdateStopRequest req);
        Task<bool> DeleteAsync(int id);
    }

    public class StopService : IStopService
    {
        private readonly IStopRepository _repo;
        public StopService(IStopRepository repo) { _repo = repo; }

        public async Task<List<StopResponse>> GetAllAsync() =>
            (await _repo.GetAllAsync()).Select(MapToResponse).ToList();

        public async Task<StopResponse?> GetByIdAsync(int id)
        {
            var s = await _repo.GetByIdAsync(id);
            return s == null ? null : MapToResponse(s);
        }

        public async Task<StopResponse> CreateAsync(CreateStopRequest req)
        {
            var stop = new Stop
            {
                Name = req.Name,
                Location = req.Location,
                Latitude = req.Latitude,
                Longitude = req.Longitude
            };
            var created = await _repo.CreateAsync(stop);
            return MapToResponse(created);
        }

        public async Task<StopResponse?> UpdateAsync(int id, UpdateStopRequest req)
        {
            var s = await _repo.GetByIdAsync(id);
            if (s == null) return null;
            s.Name = req.Name;
            s.Location = req.Location;
            s.Latitude = req.Latitude;
            s.Longitude = req.Longitude;
            await _repo.UpdateAsync(s);
            return MapToResponse(s);
        }

        public async Task<bool> DeleteAsync(int id) => await _repo.DeleteAsync(id);

        private static StopResponse MapToResponse(Stop s) => new()
        {
            Id = s.Id,
            Name = s.Name,
            Location = s.Location,
            Latitude = s.Latitude,
            Longitude = s.Longitude
        };
    }
}
