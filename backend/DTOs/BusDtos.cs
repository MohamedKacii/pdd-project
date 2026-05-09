namespace backend.DTOs
{
    public class CreateBusRequest
    {
        public string LicensePlate { get; set; } = string.Empty;
        public string Brand { get; set; } = string.Empty;
        public int MaxCapacity { get; set; }
        public string Status { get; set; } = string.Empty;
    }

    public class UpdateBusRequest
    {
        public string LicensePlate { get; set; } = string.Empty;
        public string Brand { get; set; } = string.Empty;
        public int MaxCapacity { get; set; }
        public string Status { get; set; } = string.Empty;
    }

    public class BusResponse
    {
        public int Id { get; set; }
        public string LicensePlate { get; set; } = string.Empty;
        public string Brand { get; set; } = string.Empty;
        public int MaxCapacity { get; set; }
        public string Status { get; set; } = string.Empty;
        public BusAssignmentResponse? CurrentAssignment { get; set; }
    }
}
