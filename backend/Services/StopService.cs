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
            (await _repo.GetAllAsync()).Select(s => new StopResponse { Id = s.Id, Name = s.Name, Location = s.Location }).ToList();

        public async Task<StopResponse?> GetByIdAsync(int id)
        {
            var s = await _repo.GetByIdAsync(id);
            return s == null ? null : new StopResponse { Id = s.Id, Name = s.Name, Location = s.Location };
        }

        public async Task<StopResponse> CreateAsync(CreateStopRequest req)
        {
            var stop = new Stop { Name = req.Name, Location = req.Location };
            var created = await _repo.CreateAsync(stop);
            return new StopResponse { Id = created.Id, Name = created.Name, Location = created.Location };
        }

        public async Task<StopResponse?> UpdateAsync(int id, UpdateStopRequest req)
        {
            var s = await _repo.GetByIdAsync(id);
            if (s == null) return null;
            s.Name = req.Name; s.Location = req.Location;
            await _repo.UpdateAsync(s);
            return new StopResponse { Id = s.Id, Name = s.Name, Location = s.Location };
        }

        public async Task<bool> DeleteAsync(int id) => await _repo.DeleteAsync(id);
    }
}
