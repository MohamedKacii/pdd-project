using Microsoft.AspNetCore.Mvc;
using backend.DTOs;
using backend.Services;

namespace backend.Controllers
{
    [ApiController]
    [Route("api/incidents")]
    public class IncidentsController : ControllerBase
    {
        private readonly IIncidentService _service;
        public IncidentsController(IIncidentService service) { _service = service; }

        [HttpGet] public async Task<IActionResult> GetAll() => Ok(await _service.GetAllAsync());

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var i = await _service.GetByIdAsync(id);
            return i == null ? NotFound(new { error = "Incident introuvable." }) : Ok(i);
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateIncidentRequest req)
        {
            try { var created = await _service.CreateAsync(req); return CreatedAtAction(nameof(GetById), new { id = created.Id }, created); }
            catch (Exception ex) { return BadRequest(new { error = ex.Message }); }
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateIncidentRequest req)
        {
            var updated = await _service.UpdateAsync(id, req);
            return updated == null ? NotFound(new { error = "Incident introuvable." }) : Ok(updated);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id) =>
            await _service.DeleteAsync(id) ? NoContent() : NotFound(new { error = "Incident introuvable." });

        [HttpPatch("{id}/status")]
        public async Task<IActionResult> UpdateStatus(int id, [FromBody] IncidentStatusRequest req)
        {
            try { var result = await _service.UpdateStatusAsync(id, req.Status); return result == null ? NotFound(new { error = "Incident introuvable." }) : Ok(result); }
            catch (ArgumentException ex) { return BadRequest(new { error = ex.Message }); }
            catch (InvalidOperationException ex) { return Conflict(new { error = ex.Message }); }
        }
    }
}
