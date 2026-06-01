namespace backend.Models
{
    public class Affectation
    {
        public int Id { get; set; }
        public int BusId { get; set; }
        public int DriverId { get; set; }       // FK → DriverProfile.UserId
        public int RouteId { get; set; }
        public int ScheduleId { get; set; }     // FK → Schedule.Id
        public DateTime StartDate { get; set; }
        public DateTime? EndDate { get; set; }  // null = currently active
        public bool IsArchived { get; set; } = false;
        public DateTime? ArchivedAt { get; set; }
        public string? ArchiveReason { get; set; }

        // Navigation properties
        public Bus Bus { get; set; } = null!;
        public DriverProfile Driver { get; set; } = null!;
        public Route Route { get; set; } = null!;
        public Schedule Schedule { get; set; } = null!;
        public ICollection<Trip> Trips { get; set; } = new List<Trip>();
        public ICollection<StudentSubscription> Subscriptions { get; set; } = new List<StudentSubscription>();
    }
}
