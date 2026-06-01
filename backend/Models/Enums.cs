namespace backend.Models
{
    public enum UserRole
    {
        STUDENT,
        DRIVER,
        ADMIN
    }

    public enum BusStatus
    {
        EN_SERVICE,
        HORS_SERVICE
    }

    // Kept for backward compatibility (existing DB rows)
    public enum BusAssignmentStatus
    {
        ACTIVE,
        ARCHIVED
    }

    public enum IncidentStatus
    {
        OUVERT,
        EN_COURS,
        RESOLU
    }
}
