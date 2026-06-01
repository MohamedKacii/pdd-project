using Microsoft.AspNetCore.Mvc;
using backend.DTOs;
using backend.Services;

namespace backend.Controllers
{
    [ApiController]
    [Route("api/notifications")]
    public class NotificationsController : ControllerBase
    {
        private readonly INotificationService _service;
        public NotificationsController(INotificationService service) { _service = service; }

        [HttpGet]
        public async Task<IActionResult> GetAll() => Ok(await _service.GetAllAsync());

        [HttpGet("unread-count")]
        public async Task<IActionResult> UnreadCount() => Ok(new { count = await _service.UnreadCountAsync() });

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var n = await _service.GetByIdAsync(id);
            return n == null ? NotFound(new { error = "Notification introuvable." }) : Ok(n);
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateNotificationRequest req)
        {
            var created = await _service.CreateAsync(req);
            return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateNotificationRequest req)
        {
            var updated = await _service.UpdateAsync(id, req);
            return updated == null ? NotFound(new { error = "Notification introuvable." }) : Ok(updated);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var deleted = await _service.DeleteAsync(id);
            return deleted ? NoContent() : NotFound(new { error = "Notification introuvable." });
        }

        [HttpPatch("{id}/read")]
        public async Task<IActionResult> MarkRead(int id)
        {
            var n = await _service.MarkReadAsync(id);
            return n == null ? NotFound(new { error = "Notification introuvable." }) : Ok(n);
        }

        [HttpPatch("read-all")]
        public async Task<IActionResult> MarkAllRead()
        {
            await _service.MarkAllReadAsync();
            return Ok(new { message = "Toutes les notifications marquées comme lues." });
        }
    }
}
