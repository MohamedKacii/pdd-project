using Microsoft.AspNetCore.Mvc;
using backend.DTOs;
using backend.Services;

namespace backend.Controllers
{
    [ApiController]
    [Route("api/schedules")]
    public class SchedulesController : ControllerBase
    {
        private readonly IScheduleService _service;
        public SchedulesController(IScheduleService service) { _service = service; }

        [HttpGet] public async Task<IActionResult> GetAll() => Ok(await _service.GetAllAsync());

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var s = await _service.GetByIdAsync(id);
            return s == null ? NotFound(new { error = "Horaire introuvable." }) : Ok(s);
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateScheduleRequest req)
        {
            try { var created = await _service.CreateAsync(req); return CreatedAtAction(nameof(GetById), new { id = created.Id }, created); }
            catch (FormatException) { return BadRequest(new { error = "Format d'heure invalide. Utilisez HH:mm." }); }
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateScheduleRequest req)
        {
            try { var updated = await _service.UpdateAsync(id, req); return updated == null ? NotFound(new { error = "Horaire introuvable." }) : Ok(updated); }
            catch (FormatException) { return BadRequest(new { error = "Format d'heure invalide." }); }
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id) =>
            await _service.DeleteAsync(id) ? NoContent() : NotFound(new { error = "Horaire introuvable." });
    }
}
