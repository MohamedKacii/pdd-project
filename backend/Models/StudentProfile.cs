namespace backend.Models
{
    public class StudentProfile
    {
        public int UserId { get; set; }
        public string StudentNumber { get; set; } = string.Empty;
        public string FieldOfStudy { get; set; } = string.Empty;
        public string Level { get; set; } = string.Empty;

        // Navigation properties
        public User User { get; set; } = null!;
        public ICollection<StudentSubscription> Subscriptions { get; set; } = new List<StudentSubscription>();
    }
}
