namespace backend.Models
{
    public class StudentSubscription
    {
        public int Id { get; set; }
        public int StudentId { get; set; }
        public int RouteId { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }
        public bool IsActive { get; set; }

        // Navigation properties
        public StudentProfile Student { get; set; } = null!;
        public Route Route { get; set; } = null!;
    }
}
