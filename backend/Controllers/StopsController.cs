using Microsoft.AspNetCore.Mvc;
using backend.DTOs;
using backend.Services;

namespace backend.Controllers
{
    [ApiController]
    [Route("api/stops")]
    public class StopsController : ControllerBase
    {
        private readonly IStopService _service;
        public StopsController(IStopService service) { _service = service; }

        [HttpGet] public async Task<IActionResult> GetAll() => Ok(await _service.GetAllAsync());

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var s = await _service.GetByIdAsync(id);
            return s == null ? NotFound(new { error = "Station introuvable." }) : Ok(s);
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateStopRequest req)
        {
            var created = await _service.CreateAsync(req);
            return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateStopRequest req)
        {
            var updated = await _service.UpdateAsync(id, req);
            return updated == null ? NotFound(new { error = "Station introuvable." }) : Ok(updated);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id) =>
            await _service.DeleteAsync(id) ? NoContent() : NotFound(new { error = "Station introuvable." });
    }
}
