using Microsoft.AspNetCore.Mvc;
using backend.DTOs;
using backend.Services;

namespace backend.Controllers
{
    [ApiController]
    [Route("api/route-stops")]
    public class RouteStopsController : ControllerBase
    {
        private readonly IRouteStopService _service;
        public RouteStopsController(IRouteStopService service) { _service = service; }

        [HttpGet] public async Task<IActionResult> GetAll() => Ok(await _service.GetAllAsync());

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var rs = await _service.GetByIdAsync(id);
            return rs == null ? NotFound(new { error = "Arrêt de ligne introuvable." }) : Ok(rs);
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateRouteStopRequest req)
        {
            var created = await _service.CreateAsync(req);
            return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateRouteStopRequest req)
        {
            var updated = await _service.UpdateAsync(id, req);
            return updated == null ? NotFound(new { error = "Arrêt introuvable." }) : Ok(updated);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id) =>
            await _service.DeleteAsync(id) ? NoContent() : NotFound(new { error = "Arrêt introuvable." });
    }
}
