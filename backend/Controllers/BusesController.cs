using Microsoft.AspNetCore.Mvc;
using backend.DTOs;
using backend.Services;

namespace backend.Controllers
{
    [ApiController]
    [Route("api/buses")]
    public class BusesController : ControllerBase
    {
        private readonly IBusService _service;
        public BusesController(IBusService service) { _service = service; }

        [HttpGet] public async Task<IActionResult> GetAll() => Ok(await _service.GetAllAsync());

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var b = await _service.GetByIdAsync(id);
            return b == null ? NotFound(new { error = "Bus introuvable." }) : Ok(b);
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateBusRequest req)
        {
            try { var created = await _service.CreateAsync(req); return CreatedAtAction(nameof(GetById), new { id = created.Id }, created); }
            catch (ArgumentException ex) { return BadRequest(new { error = ex.Message }); }
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateBusRequest req)
        {
            try { var updated = await _service.UpdateAsync(id, req); return updated == null ? NotFound(new { error = "Bus introuvable." }) : Ok(updated); }
            catch (ArgumentException ex) { return BadRequest(new { error = ex.Message }); }
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id) =>
            await _service.DeleteAsync(id) ? NoContent() : NotFound(new { error = "Bus introuvable." });

        [HttpGet("{id}/assignment")]
        public async Task<IActionResult> GetCurrentAssignment(int id)
        {
            var a = await _service.GetCurrentAffectationAsync(id);
            return a == null ? Ok(new { message = "Aucune affectation active." }) : Ok(a);
        }
    }
}
