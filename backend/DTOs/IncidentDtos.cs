namespace backend.DTOs
{
    public class CreateIncidentRequest
    {
        public int? TripId { get; set; }      // optional — student reports don't need a trip
        public int ReportedBy { get; set; }
        public string Category { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
    }

    public class UpdateIncidentRequest
    {
        public int? TripId { get; set; }
        public int ReportedBy { get; set; }
        public string Category { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
    }

    public class IncidentStatusRequest
    {
        public string Status { get; set; } = string.Empty;
    }

    public class IncidentResponse
    {
        public int Id { get; set; }
        public int? TripId { get; set; }      // nullable
        public int ReportedBy { get; set; }
        public string ReporterName { get; set; } = string.Empty;
        public string Category { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;
    }
}
