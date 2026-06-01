using backend.Models;
using backend.DTOs;
using backend.Repositories;

namespace backend.Services
{
    public interface INotificationService
    {
        Task<List<NotificationResponse>> GetAllAsync();
        Task<NotificationResponse?> GetByIdAsync(int id);
        Task<NotificationResponse> CreateAsync(CreateNotificationRequest req);
        Task<NotificationResponse?> UpdateAsync(int id, UpdateNotificationRequest req);
        Task<bool> DeleteAsync(int id);
        Task MarkAllReadAsync();
        Task<NotificationResponse?> MarkReadAsync(int id);
        Task<int> UnreadCountAsync();
    }

    public class NotificationService : INotificationService
    {
        private readonly INotificationRepository _repo;
        public NotificationService(INotificationRepository repo) { _repo = repo; }

        public async Task<List<NotificationResponse>> GetAllAsync() =>
            (await _repo.GetAllAsync()).Select(MapToResponse).ToList();

        public async Task<NotificationResponse?> GetByIdAsync(int id)
        {
            var n = await _repo.GetByIdAsync(id);
            return n == null ? null : MapToResponse(n);
        }

        public async Task<NotificationResponse> CreateAsync(CreateNotificationRequest req)
        {
            if (!Enum.TryParse<NotificationType>(req.Type, true, out var type))
                type = NotificationType.INFO;

            var notification = new Notification
            {
                Type = type,
                Title = req.Title,
                Description = req.Description,
                IsRead = false,
                CreatedAt = DateTime.UtcNow
            };
            await _repo.CreateAsync(notification);
            return MapToResponse(notification);
        }

        public async Task<NotificationResponse?> UpdateAsync(int id, UpdateNotificationRequest req)
        {
            var n = await _repo.GetByIdAsync(id);
            if (n == null) return null;

            if (req.Type != null && Enum.TryParse<NotificationType>(req.Type, true, out var type))
                n.Type = type;
            if (req.Title != null) n.Title = req.Title;
            if (req.Description != null) n.Description = req.Description;
            if (req.IsRead.HasValue) n.IsRead = req.IsRead.Value;

            await _repo.UpdateAsync(n);
            return MapToResponse(n);
        }

        public async Task<bool> DeleteAsync(int id) => await _repo.DeleteAsync(id);

        public async Task MarkAllReadAsync() => await _repo.MarkAllReadAsync();

        public async Task<NotificationResponse?> MarkReadAsync(int id)
        {
            var n = await _repo.GetByIdAsync(id);
            if (n == null) return null;
            n.IsRead = true;
            await _repo.UpdateAsync(n);
            return MapToResponse(n);
        }

        public async Task<int> UnreadCountAsync() => await _repo.UnreadCountAsync();

        private static NotificationResponse MapToResponse(Notification n) => new()
        {
            Id = n.Id,
            Type = n.Type.ToString().ToLower(),
            Title = n.Title,
            Description = n.Description,
            IsRead = n.IsRead,
            CreatedAt = n.CreatedAt
        };
    }
}
