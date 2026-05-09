using Microsoft.AspNetCore.Mvc;
using backend.DTOs;
using backend.Services;

namespace backend.Controllers
{
    [ApiController]
    [Route("api/student-profiles")]
    public class StudentProfilesController : ControllerBase
    {
        private readonly IStudentProfileService _service;
        public StudentProfilesController(IStudentProfileService service) { _service = service; }

        [HttpGet]
        public async Task<IActionResult> GetAll() => Ok(await _service.GetAllAsync());

        [HttpGet("{userId}")]
        public async Task<IActionResult> GetByUserId(int userId)
        {
            var profile = await _service.GetByUserIdAsync(userId);
            return profile == null ? NotFound(new { error = "Profil étudiant introuvable." }) : Ok(profile);
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateStudentProfileRequest req)
        {
            try { var created = await _service.CreateAsync(req); return CreatedAtAction(nameof(GetByUserId), new { userId = created.UserId }, created); }
            catch (Exception ex) { return BadRequest(new { error = ex.Message }); }
        }

        [HttpPut("{userId}")]
        public async Task<IActionResult> Update(int userId, [FromBody] UpdateStudentProfileRequest req)
        {
            var updated = await _service.UpdateAsync(userId, req);
            return updated == null ? NotFound(new { error = "Profil introuvable." }) : Ok(updated);
        }

        [HttpDelete("{userId}")]
        public async Task<IActionResult> Delete(int userId) =>
            await _service.DeleteAsync(userId) ? NoContent() : NotFound(new { error = "Profil introuvable." });
    }
}
