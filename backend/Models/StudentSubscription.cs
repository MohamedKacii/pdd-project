namespace backend.Models
{
    public class StudentSubscription
    {
        public int Id { get; set; }
        public int StudentId { get; set; }
        public int AffectationId { get; set; }  // FK → Affectation (was RouteId)
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }
        public bool IsActive { get; set; }
        public string Status { get; set; } = "PENDING"; // PENDING | ACTIVE | REJECTED | INACTIVE

        // Navigation properties
        public StudentProfile Student { get; set; } = null!;
        public Affectation Affectation { get; set; } = null!;
    }
}
