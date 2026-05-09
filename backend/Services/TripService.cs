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
        Task<List<IncidentResponse>> GetIncidentsAsync(int tripId);
    }

    public class TripService : ITripService
    {
        private readonly ITripRepository _repo;
        private readonly IBusRepository _busRepo;

        public TripService(ITripRepository repo, IBusRepository busRepo)
        { _repo = repo; _busRepo = busRepo; }

        public async Task<List<TripResponse>> GetAllAsync() =>
            (await _repo.GetAllAsync()).Select(MapToResponse).ToList();

        public async Task<TripResponse?> GetByIdAsync(int id)
        {
            var t = await _repo.GetByIdAsync(id);
            return t == null ? null : MapToResponse(t);
        }

        public async Task<TripResponse> CreateAsync(CreateTripRequest req)
        {
            // Business rule: bus HORS_SERVICE cannot be assigned to a trip
            var bus = await _busRepo.GetByIdAsync(req.BusId);
            if (bus == null) throw new KeyNotFoundException("Bus introuvable.");
            if (bus.Status == BusStatus.HORS_SERVICE)
                throw new InvalidOperationException("Un bus HORS_SERVICE ne peut pas effectuer un trajet.");

            // Business rule: occupancy cannot exceed max capacity
            if (req.OccupancyCount > bus.MaxCapacity)
                throw new InvalidOperationException($"Le taux d'occupation ({req.OccupancyCount}) dépasse la capacité maximale ({bus.MaxCapacity}).");

            // Business rule: driver cannot have overlapping trips on same date
            if (await _repo.HasDriverTripOnDateAsync(req.DriverId, req.TripDate))
                throw new InvalidOperationException("Ce chauffeur est déjà affecté à un trajet à cette date.");

            var trip = new Trip
            {
                ScheduleId = req.ScheduleId, BusId = req.BusId, DriverId = req.DriverId,
                TripDate = req.TripDate, OccupancyCount = req.OccupancyCount,
                ActualDeparture = string.IsNullOrEmpty(req.ActualDeparture) ? null : TimeSpan.Parse(req.ActualDeparture),
                ActualArrival = string.IsNullOrEmpty(req.ActualArrival) ? null : TimeSpan.Parse(req.ActualArrival)
            };
            await _repo.CreateAsync(trip);
            var created = await _repo.GetByIdAsync(trip.Id);
            return MapToResponse(created!);
        }

        public async Task<TripResponse?> UpdateAsync(int id, UpdateTripRequest req)
        {
            var t = await _repo.GetByIdAsync(id);
            if (t == null) return null;

            var bus = await _busRepo.GetByIdAsync(req.BusId);
            if (bus != null && req.OccupancyCount > bus.MaxCapacity)
                throw new InvalidOperationException($"Le taux d'occupation dépasse la capacité maximale ({bus.MaxCapacity}).");

            if (await _repo.HasDriverTripOnDateAsync(req.DriverId, req.TripDate, id))
                throw new InvalidOperationException("Ce chauffeur est déjà affecté à un autre trajet à cette date.");

            t.ScheduleId = req.ScheduleId; t.BusId = req.BusId; t.DriverId = req.DriverId;
            t.TripDate = req.TripDate; t.OccupancyCount = req.OccupancyCount;
            t.ActualDeparture = string.IsNullOrEmpty(req.ActualDeparture) ? null : TimeSpan.Parse(req.ActualDeparture);
            t.ActualArrival = string.IsNullOrEmpty(req.ActualArrival) ? null : TimeSpan.Parse(req.ActualArrival);
            await _repo.UpdateAsync(t);
            return MapToResponse(t);
        }

        public async Task<bool> DeleteAsync(int id) => await _repo.DeleteAsync(id);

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
            Id = t.Id, ScheduleId = t.ScheduleId, BusId = t.BusId,
            BusLicensePlate = t.Bus?.LicensePlate ?? "", DriverId = t.DriverId,
            DriverName = t.Driver?.User != null ? $"{t.Driver.User.FirstName} {t.Driver.User.LastName}" : "",
            RouteName = t.Schedule?.Route?.Name ?? "", TripDate = t.TripDate,
            PlannedDeparture = t.Schedule?.DepartureTime.ToString(@"hh\:mm"),
            PlannedArrival = t.Schedule?.ArrivalTime.ToString(@"hh\:mm"),
            ActualDeparture = t.ActualDeparture?.ToString(@"hh\:mm"),
            ActualArrival = t.ActualArrival?.ToString(@"hh\:mm"),
            OccupancyCount = t.OccupancyCount, MaxCapacity = t.Bus?.MaxCapacity ?? 0,
            IncidentCount = t.Incidents?.Count ?? 0
        };
    }
}
