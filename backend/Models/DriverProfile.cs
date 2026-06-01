namespace backend.Models
{
    public class DriverProfile
    {
        public int UserId { get; set; }
        public string LicenseNumber { get; set; } = string.Empty;
        public DateTime HiringDate { get; set; }

        // Navigation properties
        public User User { get; set; } = null!;
        public ICollection<Affectation> Affectations { get; set; } = new List<Affectation>();
    }
}
