namespace backend.DTOs
{
    public class CreateDriverProfileRequest
    {
        public int UserId { get; set; }
        public string LicenseNumber { get; set; } = string.Empty;
        public DateTime HiringDate { get; set; }
    }

    public class UpdateDriverProfileRequest
    {
        public string LicenseNumber { get; set; } = string.Empty;
        public DateTime HiringDate { get; set; }
    }

    public class DriverProfileResponse
    {
        public int UserId { get; set; }
        public string LicenseNumber { get; set; } = string.Empty;
        public DateTime HiringDate { get; set; }
        public string FirstName { get; set; } = string.Empty;
        public string LastName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
    }
}
