using Microsoft.AspNetCore.Mvc;
using backend.DTOs;
using backend.Services;

namespace backend.Controllers
{
    [ApiController]
    [Route("api/routes")]
    public class RoutesController : ControllerBase
    {
        private readonly IRouteService _service;
        public RoutesController(IRouteService service) { _service = service; }

        [HttpGet]
        public async Task<IActionResult> GetAll() => Ok(await _service.GetAllAsync());

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var r = await _service.GetByIdAsync(id);
            return r == null ? NotFound(new { error = "Ligne introuvable." }) : Ok(r);
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateRouteRequest req)
        {
            var created = await _service.CreateAsync(req);
            return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateRouteRequest req)
        {
            try
            {
                var updated = await _service.UpdateAsync(id, req);
                return updated == null ? NotFound(new { error = "Ligne introuvable." }) : Ok(updated);
            }
            catch (Exception ex)
            {
                return BadRequest(new { error = "Erreur lors de la modification. Vérifiez que le code de la ligne n'est pas déjà utilisé." });
            }
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            try
            {
                return await _service.DeleteAsync(id) ? NoContent() : NotFound(new { error = "Ligne introuvable." });
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

        [HttpGet("{id}/stops")]
        public async Task<IActionResult> GetStops(int id) => Ok(await _service.GetStopsAsync(id));

        [HttpGet("{id}/subscriptions")]
        public async Task<IActionResult> GetSubscriptions(int id) => Ok(await _service.GetActiveSubscriptionsAsync(id));
    }
}
