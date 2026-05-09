namespace backend.Models
{
    public class Route
    {
        public int Id { get; set; }
        public string Code { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
        public string DeparturePoint { get; set; } = string.Empty;
        public string ArrivalPoint { get; set; } = string.Empty;

        // Navigation properties
        public ICollection<RouteStop> RouteStops { get; set; } = new List<RouteStop>();
        public ICollection<Schedule> Schedules { get; set; } = new List<Schedule>();
        public ICollection<BusAssignment> BusAssignments { get; set; } = new List<BusAssignment>();
        public ICollection<StudentSubscription> StudentSubscriptions { get; set; } = new List<StudentSubscription>();
    }
}
