namespace backend.Models
{
    public class BusAssignment
    {
        public int Id { get; set; }
        public int BusId { get; set; }
        public int RouteId { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }
        public BusAssignmentStatus Status { get; set; }

        // Navigation properties
        public Bus Bus { get; set; } = null!;
        public Route Route { get; set; } = null!;
    }
}



//affictatio n 