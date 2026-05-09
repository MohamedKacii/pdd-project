namespace backend.DTOs
{
    public class CreateScheduleRequest
    {
        public int RouteId { get; set; }
        public string DayOfWeek { get; set; } = string.Empty;
        public string DepartureTime { get; set; } = string.Empty;
        public string ArrivalTime { get; set; } = string.Empty;
    }

    public class UpdateScheduleRequest
    {
        public int RouteId { get; set; }
        public string DayOfWeek { get; set; } = string.Empty;
        public string DepartureTime { get; set; } = string.Empty;
        public string ArrivalTime { get; set; } = string.Empty;
    }

    public class ScheduleResponse
    {
        public int Id { get; set; }
        public int RouteId { get; set; }
        public string RouteName { get; set; } = string.Empty;
        public string DayOfWeek { get; set; } = string.Empty;
        public string DepartureTime { get; set; } = string.Empty;
        public string ArrivalTime { get; set; } = string.Empty;
    }
}
