using backend.Models;
using backend.DTOs;
using backend.Repositories;

namespace backend.Services
{
    public interface IDriverProfileService
    {
        Task<List<DriverProfileResponse>> GetAllAsync();
        Task<DriverProfileResponse?> GetByUserIdAsync(int userId);
        Task<DriverProfileResponse> CreateAsync(CreateDriverProfileRequest req);
        Task<DriverProfileResponse?> UpdateAsync(int userId, UpdateDriverProfileRequest req);
        Task<bool> DeleteAsync(int userId);
    }

    public class DriverProfileService : IDriverProfileService
    {
        private readonly IDriverProfileRepository _repo;
        public DriverProfileService(IDriverProfileRepository repo) { _repo = repo; }

        public async Task<List<DriverProfileResponse>> GetAllAsync()
        {
            var profiles = await _repo.GetAllAsync();
            return profiles.Select(MapToResponse).ToList();
        }

        public async Task<DriverProfileResponse?> GetByUserIdAsync(int userId)
        {
            var p = await _repo.GetByUserIdAsync(userId);
            return p == null ? null : MapToResponse(p);
        }

        public async Task<DriverProfileResponse> CreateAsync(CreateDriverProfileRequest req)
        {
            var profile = new DriverProfile { UserId = req.UserId, LicenseNumber = req.LicenseNumber, HiringDate = req.HiringDate };
            await _repo.CreateAsync(profile);
            var created = await _repo.GetByUserIdAsync(profile.UserId);
            return MapToResponse(created!);
        }

        public async Task<DriverProfileResponse?> UpdateAsync(int userId, UpdateDriverProfileRequest req)
        {
            var p = await _repo.GetByUserIdAsync(userId);
            if (p == null) return null;
            p.LicenseNumber = req.LicenseNumber; p.HiringDate = req.HiringDate;
            await _repo.UpdateAsync(p);
            return MapToResponse(p);
        }

        public async Task<bool> DeleteAsync(int userId) => await _repo.DeleteAsync(userId);

        private static DriverProfileResponse MapToResponse(DriverProfile p) => new()
        {
            UserId = p.UserId, LicenseNumber = p.LicenseNumber, HiringDate = p.HiringDate,
            FirstName = p.User?.FirstName ?? "", LastName = p.User?.LastName ?? "", Email = p.User?.Email ?? ""
        };
    }
}
