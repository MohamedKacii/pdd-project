namespace backend.DTOs
{
    public class CreateTripRequest
    {
        public int ScheduleId { get; set; }
        public int BusId { get; set; }
        public int DriverId { get; set; }
        public DateTime TripDate { get; set; }
        public string? ActualDeparture { get; set; }
        public string? ActualArrival { get; set; }
        public int OccupancyCount { get; set; }
    }

    public class UpdateTripRequest
    {
        public int ScheduleId { get; set; }
        public int BusId { get; set; }
        public int DriverId { get; set; }
        public DateTime TripDate { get; set; }
        public string? ActualDeparture { get; set; }
        public string? ActualArrival { get; set; }
        public int OccupancyCount { get; set; }
    }

    public class TripResponse
    {
        public int Id { get; set; }
        public int ScheduleId { get; set; }
        public int BusId { get; set; }
        public string BusLicensePlate { get; set; } = string.Empty;
        public int DriverId { get; set; }
        public string DriverName { get; set; } = string.Empty;
        public string RouteName { get; set; } = string.Empty;
        public DateTime TripDate { get; set; }
        public string? PlannedDeparture { get; set; }
        public string? PlannedArrival { get; set; }
        public string? ActualDeparture { get; set; }
        public string? ActualArrival { get; set; }
        public int OccupancyCount { get; set; }
        public int MaxCapacity { get; set; }
        public int IncidentCount { get; set; }
    }
}
