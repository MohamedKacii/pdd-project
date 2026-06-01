using backend.Models;
using backend.DTOs;
using backend.Repositories;

namespace backend.Services
{
    public interface ITripService
    {
        Task<List<TripResponse>> GetAllAsync();
        Task<TripResponse?> GetByIdAsync(int id);
        Task<TripResponse> CreateAsync(CreateTripRequest req);
        Task<TripResponse?> UpdateAsync(int id, UpdateTripRequest req);
        Task<bool> DeleteAsync(int id);
        Task<List<TripResponse>> GetByAffectationIdAsync(int affectationId);
        Task<List<IncidentResponse>> GetIncidentsAsync(int tripId);
    }

    public class TripService : ITripService
    {
        private readonly ITripRepository _repo;
        private readonly IAffectationRepository _affRepo;

        public TripService(ITripRepository repo, IAffectationRepository affRepo)
        { _repo = repo; _affRepo = affRepo; }

        public async Task<List<TripResponse>> GetAllAsync() =>
            (await _repo.GetAllAsync()).Select(MapToResponse).ToList();

        public async Task<TripResponse?> GetByIdAsync(int id)
        {
            var t = await _repo.GetByIdAsync(id);
            return t == null ? null : MapToResponse(t);
        }

        public async Task<TripResponse> CreateAsync(CreateTripRequest req)
        {
            var aff = await _affRepo.GetByIdAsync(req.AffectationId);
            if (aff == null) throw new KeyNotFoundException("Affectation introuvable.");
            if (aff.IsArchived) throw new InvalidOperationException("Impossible de créer un trajet pour une affectation archivée.");

            // Business rule: bus HORS_SERVICE cannot operate
            if (aff.Bus?.Status == BusStatus.HORS_SERVICE)
                throw new InvalidOperationException("Un bus HORS_SERVICE ne peut pas effectuer un trajet.");

            // Business rule: occupancy cannot exceed max capacity
            if (req.OccupancyCount > (aff.Bus?.MaxCapacity ?? int.MaxValue))
                throw new InvalidOperationException($"Le taux d'occupation dépasse la capacité maximale ({aff.Bus?.MaxCapacity}).");

            var trip = new Trip
            {
                AffectationId = req.AffectationId,
                TripDate = req.TripDate,
                OccupancyCount = req.OccupancyCount,
                ActualDeparture = string.IsNullOrEmpty(req.ActualDeparture) ? null : TimeSpan.Parse(req.ActualDeparture),
                ActualArrival = string.IsNullOrEmpty(req.ActualArrival) ? null : TimeSpan.Parse(req.ActualArrival)
            };
            var created = await _repo.CreateAsync(trip);
            return MapToResponse(created);
        }

        public async Task<TripResponse?> UpdateAsync(int id, UpdateTripRequest req)
        {
            var t = await _repo.GetByIdAsync(id);
            if (t == null) return null;

            var aff = await _affRepo.GetByIdAsync(req.AffectationId);
            if (aff == null) throw new KeyNotFoundException("Affectation introuvable.");

            if (req.OccupancyCount > (aff.Bus?.MaxCapacity ?? int.MaxValue))
                throw new InvalidOperationException($"Le taux d'occupation dépasse la capacité maximale ({aff.Bus?.MaxCapacity}).");

            t.AffectationId = req.AffectationId;
            t.TripDate = req.TripDate;
            t.OccupancyCount = req.OccupancyCount;
            t.ActualDeparture = string.IsNullOrEmpty(req.ActualDeparture) ? null : TimeSpan.Parse(req.ActualDeparture);
            t.ActualArrival = string.IsNullOrEmpty(req.ActualArrival) ? null : TimeSpan.Parse(req.ActualArrival);
            await _repo.UpdateAsync(t);
            return MapToResponse(t);
        }

        public async Task<bool> DeleteAsync(int id) => await _repo.DeleteAsync(id);

        public async Task<List<TripResponse>> GetByAffectationIdAsync(int affectationId) =>
            (await _repo.GetByAffectationIdAsync(affectationId)).Select(MapToResponse).ToList();

        public async Task<List<IncidentResponse>> GetIncidentsAsync(int tripId)
        {
            var incidents = await _repo.GetIncidentsAsync(tripId);
            return incidents.Select(i => new IncidentResponse
            {
                Id = i.Id, TripId = i.TripId, ReportedBy = i.ReportedBy,
                ReporterName = i.Reporter != null ? $"{i.Reporter.FirstName} {i.Reporter.LastName}" : "",
                Category = i.Category, Description = i.Description, Status = i.Status.ToString()
            }).ToList();
        }

        private static TripResponse MapToResponse(Trip t) => new()
        {
            Id = t.Id,
            AffectationId = t.AffectationId,
            RouteId = t.Affectation?.RouteId ?? 0,
            RouteName = t.Affectation?.Route?.Name ?? "",
            RouteCode = t.Affectation?.Route?.Code ?? "",
            BusId = t.Affectation?.BusId ?? 0,
            BusLicensePlate = t.Affectation?.Bus?.LicensePlate ?? "",
            DriverId = t.Affectation?.DriverId ?? 0,
            DriverName = t.Affectation?.Driver?.User != null
                ? $"{t.Affectation.Driver.User.FirstName} {t.Affectation.Driver.User.LastName}" : "",
            ScheduleId = t.Affectation?.ScheduleId ?? 0,
            ScheduleDayOfWeek = t.Affectation?.Schedule?.DayOfWeek ?? "",
            PlannedDeparture = t.Affectation?.Schedule?.DepartureTime,
            PlannedArrival = t.Affectation?.Schedule?.ArrivalTime,
            TripDate = t.TripDate,
            ActualDeparture = t.ActualDeparture,
            ActualArrival = t.ActualArrival,
            OccupancyCount = t.OccupancyCount,
            MaxCapacity = t.Affectation?.Bus?.MaxCapacity ?? 0,
            IncidentCount = t.Incidents?.Count ?? 0
        };
    }
}
