namespace backend.DTOs
{
    public class CreateRouteRequest
    {
        public string Code { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
        public string DeparturePoint { get; set; } = string.Empty;
        public string ArrivalPoint { get; set; } = string.Empty;
    }

    public class UpdateRouteRequest
    {
        public string Code { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
        public string DeparturePoint { get; set; } = string.Empty;
        public string ArrivalPoint { get; set; } = string.Empty;
    }

    public class RouteResponse
    {
        public int Id { get; set; }
        public string Code { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
        public string DeparturePoint { get; set; } = string.Empty;
        public string ArrivalPoint { get; set; } = string.Empty;
        public int StopCount { get; set; }
        public int ActiveSubscriptionCount { get; set; }
        public List<RouteStopInfo> RouteStops { get; set; } = new();
    }

    public class RouteStopInfo
    {
        public int StopId { get; set; }
        public int StopOrder { get; set; }
    }
}
