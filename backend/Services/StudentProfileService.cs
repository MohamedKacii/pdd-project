using backend.Models;
using backend.DTOs;
using backend.Repositories;

namespace backend.Services
{
    public interface IStudentProfileService
    {
        Task<List<StudentProfileResponse>> GetAllAsync();
        Task<StudentProfileResponse?> GetByUserIdAsync(int userId);
        Task<StudentProfileResponse> CreateAsync(CreateStudentProfileRequest request);
        Task<StudentProfileResponse?> UpdateAsync(int userId, UpdateStudentProfileRequest request);
        Task<bool> DeleteAsync(int userId);
    }

    public class StudentProfileService : IStudentProfileService
    {
        private readonly IStudentProfileRepository _repo;
        public StudentProfileService(IStudentProfileRepository repo) { _repo = repo; }

        public async Task<List<StudentProfileResponse>> GetAllAsync()
        {
            var profiles = await _repo.GetAllAsync();
            return profiles.Select(MapToResponse).ToList();
        }

        public async Task<StudentProfileResponse?> GetByUserIdAsync(int userId)
        {
            var profile = await _repo.GetByUserIdAsync(userId);
            return profile == null ? null : MapToResponse(profile);
        }

        public async Task<StudentProfileResponse> CreateAsync(CreateStudentProfileRequest request)
        {
            var profile = new StudentProfile
            {
                UserId = request.UserId, StudentNumber = request.StudentNumber,
                FieldOfStudy = request.FieldOfStudy, Level = request.Level
            };
            await _repo.CreateAsync(profile);
            var created = await _repo.GetByUserIdAsync(profile.UserId);
            return MapToResponse(created!);
        }

        public async Task<StudentProfileResponse?> UpdateAsync(int userId, UpdateStudentProfileRequest request)
        {
            var profile = await _repo.GetByUserIdAsync(userId);
            if (profile == null) return null;
            profile.StudentNumber = request.StudentNumber;
            profile.FieldOfStudy = request.FieldOfStudy;
            profile.Level = request.Level;
            await _repo.UpdateAsync(profile);
            return MapToResponse(profile);
        }

        public async Task<bool> DeleteAsync(int userId) => await _repo.DeleteAsync(userId);

        private static StudentProfileResponse MapToResponse(StudentProfile p) => new()
        {
            UserId = p.UserId, StudentNumber = p.StudentNumber,
            FieldOfStudy = p.FieldOfStudy, Level = p.Level,
            FirstName = p.User?.FirstName ?? "", LastName = p.User?.LastName ?? "", Email = p.User?.Email ?? ""
        };
    }
}
