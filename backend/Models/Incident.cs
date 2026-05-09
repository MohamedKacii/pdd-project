namespace backend.Models
{
    public class Incident
    {
        public int Id { get; set; }
        public int TripId { get; set; }
        public int ReportedBy { get; set; }
        public string Category { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public IncidentStatus Status { get; set; }

        // Navigation properties
        public Trip Trip { get; set; } = null!;
        public User Reporter { get; set; } = null!;
    }
}
