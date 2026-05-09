using Microsoft.AspNetCore.Mvc;
using backend.DTOs;
using backend.Services;

namespace backend.Controllers
{
    [ApiController]
    [Route("api/bus-assignments")]
    public class BusAssignmentsController : ControllerBase
    {
        private readonly IBusAssignmentService _service;
        public BusAssignmentsController(IBusAssignmentService service) { _service = service; }

        [HttpGet] public async Task<IActionResult> GetAll() => Ok(await _service.GetAllAsync());

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var a = await _service.GetByIdAsync(id);
            return a == null ? NotFound(new { error = "Affectation introuvable." }) : Ok(a);
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateBusAssignmentRequest req)
        {
            try { var created = await _service.CreateAsync(req); return CreatedAtAction(nameof(GetById), new { id = created.Id }, created); }
            catch (KeyNotFoundException ex) { return NotFound(new { error = ex.Message }); }
            catch (InvalidOperationException ex) { return Conflict(new { error = ex.Message }); }
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateBusAssignmentRequest req)
        {
            try { var updated = await _service.UpdateAsync(id, req); return updated == null ? NotFound(new { error = "Affectation introuvable." }) : Ok(updated); }
            catch (ArgumentException ex) { return BadRequest(new { error = ex.Message }); }
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id) =>
            await _service.DeleteAsync(id) ? NoContent() : NotFound(new { error = "Affectation introuvable." });

        [HttpGet("bus/{busId}/history")]
        public async Task<IActionResult> GetByBusId(int busId) => Ok(await _service.GetByBusIdAsync(busId));
    }
}
