namespace backend.Models
{
    public class Trip
    {
        public int Id { get; set; }
        public int AffectationId { get; set; }  // FK → Affectation (was ScheduleId + BusId + DriverId)
        public DateTime TripDate { get; set; }
        public TimeSpan? ActualDeparture { get; set; }
        public TimeSpan? ActualArrival { get; set; }
        public int OccupancyCount { get; set; }

        // Navigation properties
        public Affectation Affectation { get; set; } = null!;
        public ICollection<Incident> Incidents { get; set; } = new List<Incident>();
    }
}
