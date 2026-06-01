namespace backend.Models
{
    public class Incident
    {
        public int Id { get; set; }
        public int? TripId { get; set; }      // nullable — student incidents don't require a trip
        public int ReportedBy { get; set; }
        public string Category { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public IncidentStatus Status { get; set; }

        // Navigation properties
        public Trip? Trip { get; set; }
        public User Reporter { get; set; } = null!;
    }
}
