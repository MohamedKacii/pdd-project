using Microsoft.AspNetCore.Mvc;
using backend.DTOs;
using backend.Services;

namespace backend.Controllers
{
    [ApiController]
    [Route("api/affectations")]
    public class AffectationsController : ControllerBase
    {
        private readonly IAffectationService _service;
        public AffectationsController(IAffectationService service) { _service = service; }

        /// <summary>GET /api/affectations — active affectations only</summary>
        [HttpGet]
        public async Task<IActionResult> GetAll() => Ok(await _service.GetAllAsync(false));

        /// <summary>GET /api/affectations/all — including archived (for admin views)</summary>
        [HttpGet("all")]
        public async Task<IActionResult> GetAllIncludingArchived() => Ok(await _service.GetAllAsync(true));

        /// <summary>GET /api/affectations/history — archived records (historique tab)</summary>
        [HttpGet("history")]
        public async Task<IActionResult> GetHistory() => Ok(await _service.GetHistoryAsync());

        /// <summary>GET /api/affectations/by-route/{routeId}</summary>
        [HttpGet("by-route/{routeId}")]
        public async Task<IActionResult> GetByRoute(int routeId) => Ok(await _service.GetByRouteIdAsync(routeId));

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var a = await _service.GetByIdAsync(id);
            return a == null ? NotFound(new { error = "Affectation introuvable." }) : Ok(a);
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateAffectationRequest req)
        {
            try
            {
                var created = await _service.CreateAsync(req);
                return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
            }
            catch (KeyNotFoundException ex) { return NotFound(new { error = ex.Message }); }
            catch (InvalidOperationException ex) { return Conflict(new { error = ex.Message }); }
        }

        /// <summary>
        /// PUT archives the current record and creates a new one.
        /// </summary>
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateAffectationRequest req)
        {
            try
            {
                var updated = await _service.UpdateAsync(id, req);
                return Ok(updated);
            }
            catch (KeyNotFoundException ex) { return NotFound(new { error = ex.Message }); }
            catch (InvalidOperationException ex) { return Conflict(new { error = ex.Message }); }
        }

        /// <summary>PATCH /api/affectations/{id}/archive — explicitly archive without updating</summary>
        [HttpPatch("{id}/archive")]
        public async Task<IActionResult> Archive(int id, [FromBody] ArchiveAffectationRequest req)
        {
            var result = await _service.ArchiveAsync(id, req.Reason);
            return result == null ? NotFound(new { error = "Affectation introuvable." }) : Ok(result);
        }

        /// <summary>DELETE only allowed if no subscriptions and no trips exist.</summary>
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            try { return await _service.DeleteAsync(id) ? NoContent() : NotFound(new { error = "Affectation introuvable." }); }
            catch (InvalidOperationException ex) { return Conflict(new { error = ex.Message }); }
        }

        /// <summary>GET /api/affectations/{id}/trips — list trips for this affectation</summary>
        [HttpGet("{id}/trips")]
        public async Task<IActionResult> GetTrips(int id, [FromServices] ITripService tripService) =>
            Ok(await tripService.GetByAffectationIdAsync(id));
    }
}
