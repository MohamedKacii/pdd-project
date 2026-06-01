namespace backend.DTOs
{
    public class CreateTripRequest
    {
        public int AffectationId { get; set; }  // Was: ScheduleId + BusId + DriverId
        public DateTime TripDate { get; set; }
        public string? ActualDeparture { get; set; }
        public string? ActualArrival { get; set; }
        public int OccupancyCount { get; set; }
    }

    public class UpdateTripRequest
    {
        public int AffectationId { get; set; }
        public DateTime TripDate { get; set; }
        public string? ActualDeparture { get; set; }
        public string? ActualArrival { get; set; }
        public int OccupancyCount { get; set; }
    }

    public class TripResponse
    {
        public int Id { get; set; }
        public int AffectationId { get; set; }
        // Derived from Affectation for frontend
        public int RouteId { get; set; }
        public string RouteName { get; set; } = string.Empty;
        public string RouteCode { get; set; } = string.Empty;
        public int BusId { get; set; }
        public string BusLicensePlate { get; set; } = string.Empty;
        public int DriverId { get; set; }
        public string DriverName { get; set; } = string.Empty;
        public int ScheduleId { get; set; }
        public string ScheduleDayOfWeek { get; set; } = string.Empty;
        public TimeSpan? PlannedDeparture { get; set; }
        public TimeSpan? PlannedArrival { get; set; }
        public DateTime TripDate { get; set; }
        public TimeSpan? ActualDeparture { get; set; }
        public TimeSpan? ActualArrival { get; set; }
        public int OccupancyCount { get; set; }
        public int MaxCapacity { get; set; }
        public int IncidentCount { get; set; }
    }
}
