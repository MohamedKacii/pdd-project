using Microsoft.AspNetCore.Mvc;
using backend.DTOs;
using backend.Services;

namespace backend.Controllers
{
    [ApiController]
    [Route("api/trips")]
    public class TripsController : ControllerBase
    {
        private readonly ITripService _service;
        public TripsController(ITripService service) { _service = service; }

        [HttpGet] public async Task<IActionResult> GetAll() => Ok(await _service.GetAllAsync());

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var t = await _service.GetByIdAsync(id);
            return t == null ? NotFound(new { error = "Trajet introuvable." }) : Ok(t);
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateTripRequest req)
        {
            try { var created = await _service.CreateAsync(req); return CreatedAtAction(nameof(GetById), new { id = created.Id }, created); }
            catch (KeyNotFoundException ex) { return NotFound(new { error = ex.Message }); }
            catch (InvalidOperationException ex) { return Conflict(new { error = ex.Message }); }
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateTripRequest req)
        {
            try { var updated = await _service.UpdateAsync(id, req); return updated == null ? NotFound(new { error = "Trajet introuvable." }) : Ok(updated); }
            catch (InvalidOperationException ex) { return Conflict(new { error = ex.Message }); }
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id) =>
            await _service.DeleteAsync(id) ? NoContent() : NotFound(new { error = "Trajet introuvable." });

        [HttpGet("{id}/incidents")]
        public async Task<IActionResult> GetIncidents(int id) => Ok(await _service.GetIncidentsAsync(id));

        [HttpGet("by-affectation/{affectationId}")]
        public async Task<IActionResult> GetByAffectation(int affectationId) =>
            Ok(await _service.GetByAffectationIdAsync(affectationId));
    }
}
