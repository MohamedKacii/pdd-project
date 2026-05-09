namespace backend.DTOs
{
    public class CreateStudentProfileRequest
    {
        public int UserId { get; set; }
        public string StudentNumber { get; set; } = string.Empty;
        public string FieldOfStudy { get; set; } = string.Empty;
        public string Level { get; set; } = string.Empty;
    }

    public class UpdateStudentProfileRequest
    {
        public string StudentNumber { get; set; } = string.Empty;
        public string FieldOfStudy { get; set; } = string.Empty;
        public string Level { get; set; } = string.Empty;
    }

    public class StudentProfileResponse
    {
        public int UserId { get; set; }
        public string StudentNumber { get; set; } = string.Empty;
        public string FieldOfStudy { get; set; } = string.Empty;
        public string Level { get; set; } = string.Empty;
        public string FirstName { get; set; } = string.Empty;
        public string LastName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
    }
}
