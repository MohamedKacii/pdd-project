using Microsoft.AspNetCore.Mvc;
using backend.DTOs;
using backend.Services;

namespace backend.Controllers
{
    [ApiController]
    [Route("api/student-subscriptions")]
    public class StudentSubscriptionsController : ControllerBase
    {
        private readonly IStudentSubscriptionService _service;
        public StudentSubscriptionsController(IStudentSubscriptionService service) { _service = service; }

        [HttpGet] public async Task<IActionResult> GetAll() => Ok(await _service.GetAllAsync());

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var s = await _service.GetByIdAsync(id);
            return s == null ? NotFound(new { error = "Abonnement introuvable." }) : Ok(s);
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateStudentSubscriptionRequest req)
        {
            try { var created = await _service.CreateAsync(req); return CreatedAtAction(nameof(GetById), new { id = created.Id }, created); }
            catch (InvalidOperationException ex) { return Conflict(new { error = ex.Message }); }
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateStudentSubscriptionRequest req)
        {
            var updated = await _service.UpdateAsync(id, req);
            return updated == null ? NotFound(new { error = "Abonnement introuvable." }) : Ok(updated);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id) =>
            await _service.DeleteAsync(id) ? NoContent() : NotFound(new { error = "Abonnement introuvable." });

        [HttpGet("student/{studentId}/history")]
        public async Task<IActionResult> GetByStudentId(int studentId) => Ok(await _service.GetByStudentIdAsync(studentId));

        [HttpPatch("{id}/activate")]
        public async Task<IActionResult> Activate(int id)
        {
            try { var result = await _service.ActivateAsync(id); return result == null ? NotFound(new { error = "Abonnement introuvable." }) : Ok(result); }
            catch (InvalidOperationException ex) { return Conflict(new { error = ex.Message }); }
        }

        [HttpPatch("{id}/deactivate")]
        public async Task<IActionResult> Deactivate(int id)
        {
            var result = await _service.DeactivateAsync(id);
            return result == null ? NotFound(new { error = "Abonnement introuvable." }) : Ok(result);
        }

        [HttpPatch("{id}/approve")]
        public async Task<IActionResult> Approve(int id)
        {
            var result = await _service.ApproveAsync(id);
            return result == null ? NotFound(new { error = "Abonnement introuvable." }) : Ok(result);
        }

        [HttpPatch("{id}/reject")]
        public async Task<IActionResult> Reject(int id)
        {
            var result = await _service.RejectAsync(id);
            return result == null ? NotFound(new { error = "Abonnement introuvable." }) : Ok(result);
        }
    }
}
