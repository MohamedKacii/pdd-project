using backend.Models;
using backend.DTOs;
using backend.Repositories;

namespace backend.Services
{
    public interface IIncidentService
    {
        Task<List<IncidentResponse>> GetAllAsync();
        Task<IncidentResponse?> GetByIdAsync(int id);
        Task<IncidentResponse> CreateAsync(CreateIncidentRequest req);
        Task<IncidentResponse?> UpdateAsync(int id, UpdateIncidentRequest req);
        Task<bool> DeleteAsync(int id);
        Task<IncidentResponse?> UpdateStatusAsync(int id, string newStatus);
    }

    public class IncidentService : IIncidentService
    {
        private readonly IIncidentRepository _repo;
        public IncidentService(IIncidentRepository repo) { _repo = repo; }

        public async Task<List<IncidentResponse>> GetAllAsync() =>
            (await _repo.GetAllAsync()).Select(MapToResponse).ToList();

        public async Task<IncidentResponse?> GetByIdAsync(int id)
        {
            var i = await _repo.GetByIdAsync(id);
            return i == null ? null : MapToResponse(i);
        }

        public async Task<IncidentResponse> CreateAsync(CreateIncidentRequest req)
        {
            var incident = new Incident
            {
                TripId = req.TripId, ReportedBy = req.ReportedBy,
                Category = req.Category, Description = req.Description,
                Status = IncidentStatus.OUVERT
            };
            await _repo.CreateAsync(incident);
            var created = await _repo.GetByIdAsync(incident.Id);
            return MapToResponse(created!);
        }

        public async Task<IncidentResponse?> UpdateAsync(int id, UpdateIncidentRequest req)
        {
            var i = await _repo.GetByIdAsync(id);
            if (i == null) return null;
            i.TripId = req.TripId; i.ReportedBy = req.ReportedBy;
            i.Category = req.Category; i.Description = req.Description;
            await _repo.UpdateAsync(i);
            return MapToResponse(i);
        }

        public async Task<bool> DeleteAsync(int id) => await _repo.DeleteAsync(id);

        public async Task<IncidentResponse?> UpdateStatusAsync(int id, string newStatus)
        {
            var i = await _repo.GetByIdAsync(id);
            if (i == null) return null;

            if (!Enum.TryParse<IncidentStatus>(newStatus, true, out var target))
                throw new ArgumentException("Statut invalide. Utilisez OUVERT, EN_COURS ou RESOLU.");

            // Business rule: status must follow OUVERT → EN_COURS → RESOLU
            var valid = (i.Status, target) switch
            {
                (IncidentStatus.OUVERT, IncidentStatus.EN_COURS) => true,
                (IncidentStatus.EN_COURS, IncidentStatus.RESOLU) => true,
                _ => false
            };

            if (!valid)
                throw new InvalidOperationException($"Transition de statut invalide : {i.Status} → {target}. " +
                    "Le cycle est : OUVERT → EN_COURS → RESOLU.");

            i.Status = target;
            await _repo.UpdateAsync(i);
            return MapToResponse(i);
        }

        private static IncidentResponse MapToResponse(Incident i) => new()
        {
            Id = i.Id, TripId = i.TripId, ReportedBy = i.ReportedBy,
            ReporterName = i.Reporter != null ? $"{i.Reporter.FirstName} {i.Reporter.LastName}" : "",
            Category = i.Category, Description = i.Description, Status = i.Status.ToString()
        };
    }
}
