namespace backend.DTOs
{
    public class CreateStudentSubscriptionRequest
    {
        public int StudentId { get; set; }
        public int AffectationId { get; set; }  // Used by admin (direct affectation)
        public int RouteId { get; set; }          // Used by student (auto-resolves to active affectation)
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }
        public string? Status { get; set; } // Optional, defaults to PENDING in service
    }

    public class UpdateStudentSubscriptionRequest
    {
        public int StudentId { get; set; }
        public int AffectationId { get; set; }  // Was RouteId
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }
    }

    public class StudentSubscriptionResponse
    {
        public int Id { get; set; }
        public int StudentId { get; set; }
        public string StudentName { get; set; } = string.Empty;
        public int AffectationId { get; set; }
        // Derived from Affectation for frontend convenience
        public int RouteId { get; set; }
        public string RouteName { get; set; } = string.Empty;
        public string RouteCode { get; set; } = string.Empty;
        public string BusLicensePlate { get; set; } = string.Empty;
        public string DriverName { get; set; } = string.Empty;
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }
        public bool IsActive { get; set; }
        public string Status { get; set; } = "PENDING";
    }
}
