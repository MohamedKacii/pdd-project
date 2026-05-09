using Microsoft.AspNetCore.Mvc;
using backend.DTOs;
using backend.Services;

namespace backend.Controllers
{
    [ApiController]
    [Route("api/driver-profiles")]
    public class DriverProfilesController : ControllerBase
    {
        private readonly IDriverProfileService _service;
        public DriverProfilesController(IDriverProfileService service) { _service = service; }

        [HttpGet]
        public async Task<IActionResult> GetAll() => Ok(await _service.GetAllAsync());

        [HttpGet("{userId}")]
        public async Task<IActionResult> GetByUserId(int userId)
        {
            var p = await _service.GetByUserIdAsync(userId);
            return p == null ? NotFound(new { error = "Profil chauffeur introuvable." }) : Ok(p);
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateDriverProfileRequest req)
        {
            try { var created = await _service.CreateAsync(req); return CreatedAtAction(nameof(GetByUserId), new { userId = created.UserId }, created); }
            catch (Exception ex) { return BadRequest(new { error = ex.Message }); }
        }

        [HttpPut("{userId}")]
        public async Task<IActionResult> Update(int userId, [FromBody] UpdateDriverProfileRequest req)
        {
            var updated = await _service.UpdateAsync(userId, req);
            return updated == null ? NotFound(new { error = "Profil introuvable." }) : Ok(updated);
        }

        [HttpDelete("{userId}")]
        public async Task<IActionResult> Delete(int userId) =>
            await _service.DeleteAsync(userId) ? NoContent() : NotFound(new { error = "Profil introuvable." });
    }
}
