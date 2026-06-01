using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using backend.Services;

namespace backend.Controllers
{
    [ApiController]
    [Route("api/dashboard")]
    public class DashboardController : ControllerBase
    {
        private readonly IDashboardService _service;
        public DashboardController(IDashboardService service) { _service = service; }

        [HttpGet("stats")]
        public async Task<IActionResult> GetStats() => Ok(await _service.GetStatsAsync());
    }
}
