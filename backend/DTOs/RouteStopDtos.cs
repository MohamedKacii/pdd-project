namespace backend.DTOs
{
    public class CreateRouteStopRequest
    {
        public int RouteId { get; set; }
        public int StopId { get; set; }
        public int StopOrder { get; set; }
    }

    public class UpdateRouteStopRequest
    {
        public int RouteId { get; set; }
        public int StopId { get; set; }
        public int StopOrder { get; set; }
    }

    public class RouteStopResponse
    {
        public int Id { get; set; }
        public int RouteId { get; set; }
        public string RouteName { get; set; } = string.Empty;
        public int StopId { get; set; }
        public string StopName { get; set; } = string.Empty;
        public int StopOrder { get; set; }
    }
}
