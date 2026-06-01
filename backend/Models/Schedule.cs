namespace backend.Models
{
    public class Schedule
    {
        public int Id { get; set; }
        public int RouteId { get; set; }
        public string DayOfWeek { get; set; } = string.Empty;
        public TimeSpan DepartureTime { get; set; }
        public TimeSpan ArrivalTime { get; set; }

        // Navigation properties
        public Route Route { get; set; } = null!;
        public ICollection<Affectation> Affectations { get; set; } = new List<Affectation>();
    }
}
