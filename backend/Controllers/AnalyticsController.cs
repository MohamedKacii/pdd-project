using Microsoft.AspNetCore.Mvc;
using backend.Services;

namespace backend.Controllers
{
    [ApiController]
    [Route("api/analytics")]
    public class AnalyticsController : ControllerBase
    {
        private readonly IAnalyticsService _service;
        public AnalyticsController(IAnalyticsService service) { _service = service; }

        [HttpGet("overview")]
        public async Task<IActionResult> GetOverview() => Ok(await _service.GetOverviewAsync());

        [HttpGet("daily-volume")]
        public async Task<IActionResult> GetDailyVolume([FromQuery] int days = 14) =>
            Ok(await _service.GetDailyVolumeAsync(days));

        [HttpGet("route-popularity")]
        public async Task<IActionResult> GetRoutePopularity() => Ok(await _service.GetRoutePopularityAsync());

        [HttpGet("peak-hours")]
        public async Task<IActionResult> GetPeakHours() => Ok(await _service.GetPeakHoursAsync());

        [HttpGet("incidents-breakdown")]
        public async Task<IActionResult> GetIncidentBreakdown() => Ok(await _service.GetIncidentBreakdownAsync());

        [HttpGet("fleet-utilization")]
        public async Task<IActionResult> GetFleetUtilization() => Ok(await _service.GetFleetUtilizationAsync());
    }
}
