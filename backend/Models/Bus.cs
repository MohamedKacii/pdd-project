namespace backend.Models
{
    public class Bus
    {
        public int Id { get; set; }
        public string LicensePlate { get; set; } = string.Empty;
        public string Brand { get; set; } = string.Empty;
        public int MaxCapacity { get; set; }
        public BusStatus Status { get; set; }

        // Navigation properties
        public ICollection<BusAssignment> BusAssignments { get; set; } = new List<BusAssignment>();
        public ICollection<Trip> Trips { get; set; } = new List<Trip>();
    }
}
