namespace backend.Models
{
    public class User
    {
        public int Id { get; set; }
        public string Email { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
        public string FirstName { get; set; } = string.Empty;
        public string LastName { get; set; } = string.Empty;
        public UserRole Role { get; set; }

        // Navigation properties
        public StudentProfile? StudentProfile { get; set; }
        public DriverProfile? DriverProfile { get; set; }
        public ICollection<Incident> ReportedIncidents { get; set; } = new List<Incident>();
    }
}
