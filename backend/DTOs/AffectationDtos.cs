namespace backend.DTOs
{
    public class AffectationResponse
    {
        public int Id { get; set; }
        public int BusId { get; set; }
        public string BusLicensePlate { get; set; } = string.Empty;
        public string BusBrand { get; set; } = string.Empty;
        public int DriverId { get; set; }
        public string DriverName { get; set; } = string.Empty;
        public string DriverLicense { get; set; } = string.Empty;
        public int RouteId { get; set; }
        public string RouteName { get; set; } = string.Empty;
        public string RouteCode { get; set; } = string.Empty;
        public int ScheduleId { get; set; }
        public string ScheduleDayOfWeek { get; set; } = string.Empty;
        public TimeSpan DepartureTime { get; set; }
        public TimeSpan ArrivalTime { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime? EndDate { get; set; }
        public bool IsArchived { get; set; }
        public DateTime? ArchivedAt { get; set; }
        public string? ArchiveReason { get; set; }
        public int TripCount { get; set; }
        public int SubscriptionCount { get; set; }
    }

    public class CreateAffectationRequest
    {
        public int BusId { get; set; }
        public int DriverId { get; set; }
        public int RouteId { get; set; }
        public int ScheduleId { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime? EndDate { get; set; }
    }

    public class UpdateAffectationRequest
    {
        public int BusId { get; set; }
        public int DriverId { get; set; }
        public int RouteId { get; set; }
        public int ScheduleId { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime? EndDate { get; set; }
        // When updating, current record is archived with this reason
        public string ArchiveReason { get; set; } = "Mise à jour de l'affectation";
    }

    public class ArchiveAffectationRequest
    {
        public string Reason { get; set; } = string.Empty;
    }
}
