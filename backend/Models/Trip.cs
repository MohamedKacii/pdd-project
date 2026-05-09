namespace backend.Models
{
    public class Trip
    {
        public int Id { get; set; }
        public int ScheduleId { get; set; }
        public int BusId { get; set; }
        public int DriverId { get; set; }
        public DateTime TripDate { get; set; }
        public TimeSpan? ActualDeparture { get; set; }
        public TimeSpan? ActualArrival { get; set; }
        public int OccupancyCount { get; set; }

        // Navigation properties
        public Schedule Schedule { get; set; } = null!;
        public Bus Bus { get; set; } = null!;
        public DriverProfile Driver { get; set; } = null!;
        public ICollection<Incident> Incidents { get; set; } = new List<Incident>();
    }
}
