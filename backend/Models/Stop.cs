namespace backend.Models
{
    public class Stop
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Location { get; set; } = string.Empty;
        public double? Latitude { get; set; }
        public double? Longitude { get; set; }

        // Navigation properties
        public ICollection<RouteStop> RouteStops { get; set; } = new List<RouteStop>();
    }
}
