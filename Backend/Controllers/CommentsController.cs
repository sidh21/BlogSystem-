using BlogApi.DTOs;
using BlogApi.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace BlogApi.Controllers;

[ApiController]
[Route("api/posts/{postId}/comments")]
public class CommentsController : ControllerBase
{
    private readonly CommentService _comments;

    public CommentsController(CommentService comments) => _comments = comments;

    private string? CurrentUserId => User.FindFirstValue(ClaimTypes.NameIdentifier);
    private string? CurrentUserName => User.FindFirstValue(ClaimTypes.Name);
    private bool IsAdmin => User.IsInRole("admin");

    // GET /api/posts/{postId}/comments
    [HttpGet]
    public async Task<IActionResult> GetAll(string postId)
    {
        var comments = await _comments.GetByPostAsync(postId);
        return Ok(comments);
    }

    // POST /api/posts/{postId}/comments
    [Authorize]
    [HttpPost]
    public async Task<IActionResult> Create(string postId, [FromBody] CreateCommentRequest req)
    {
        if (string.IsNullOrWhiteSpace(req.Content))
            return BadRequest(new { message = "Comment content is required." });

        var comment = await _comments.CreateAsync(postId, req, CurrentUserId!, CurrentUserName!);
        return Ok(comment);
    }

    // DELETE /api/posts/{postId}/comments/{commentId}
    [Authorize]
    [HttpDelete("{commentId}")]
    public async Task<IActionResult> Delete(string postId, string commentId)
    {
        var success = await _comments.DeleteAsync(commentId, CurrentUserId!, IsAdmin);
        if (!success) return NotFound(new { message = "Comment not found or access denied." });
        return NoContent();
    }
}
