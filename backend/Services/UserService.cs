using backend.Models;
using backend.DTOs;
using backend.Repositories;

namespace backend.Services
{
    public interface IUserService
    {
        Task<List<UserResponse>> GetAllAsync(string? role);
        Task<UserResponse?> GetByIdAsync(int id);
        Task<UserResponse> CreateAsync(CreateUserRequest request);
        Task<UserResponse?> UpdateAsync(int id, UpdateUserRequest request);
        Task<bool> DeleteAsync(int id);
    }

    public class UserService : IUserService
    {
        private readonly IUserRepository _repo;
        public UserService(IUserRepository repo) { _repo = repo; }

        public async Task<List<UserResponse>> GetAllAsync(string? role)
        {
            UserRole? roleEnum = null;
            if (!string.IsNullOrEmpty(role) && Enum.TryParse<UserRole>(role, true, out var parsed))
                roleEnum = parsed;
            var users = await _repo.GetAllAsync(roleEnum);
            return users.Select(MapToResponse).ToList();
        }

        public async Task<UserResponse?> GetByIdAsync(int id)
        {
            var user = await _repo.GetByIdAsync(id);
            return user == null ? null : MapToResponse(user);
        }

        public async Task<UserResponse> CreateAsync(CreateUserRequest request)
        {
            if (!Enum.TryParse<UserRole>(request.Role, true, out var role))
                throw new ArgumentException("Rôle invalide. Utilisez STUDENT, DRIVER ou ADMIN.");

            var existing = await _repo.GetByEmailAsync(request.Email);
            if (existing != null) throw new InvalidOperationException("Un utilisateur avec cet email existe déjà.");

            var user = new User
            {
                Email = request.Email, Password = BCrypt.Net.BCrypt.HashPassword(request.Password),
                FirstName = request.FirstName, LastName = request.LastName, Role = role
            };
            var created = await _repo.CreateAsync(user);
            return MapToResponse(created);
        }

        public async Task<UserResponse?> UpdateAsync(int id, UpdateUserRequest request)
        {
            var user = await _repo.GetByIdAsync(id);
            if (user == null) return null;
            if (!Enum.TryParse<UserRole>(request.Role, true, out var role))
                throw new ArgumentException("Rôle invalide.");

            user.Email = request.Email;
            user.Password = !string.IsNullOrEmpty(request.Password) ? BCrypt.Net.BCrypt.HashPassword(request.Password) : user.Password;
            user.FirstName = request.FirstName; user.LastName = request.LastName; user.Role = role;
            var updated = await _repo.UpdateAsync(user);
            return MapToResponse(updated);
        }

        public async Task<bool> DeleteAsync(int id) => await _repo.DeleteAsync(id);

        private static UserResponse MapToResponse(User u) => new()
        {
            Id = u.Id, Email = u.Email, FirstName = u.FirstName, LastName = u.LastName, Role = u.Role.ToString()
        };
    }
}
