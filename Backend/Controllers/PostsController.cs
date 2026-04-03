using BlogApi.DTOs;
using BlogApi.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace BlogApi.Controllers;

[ApiController]
[Route("api/posts")]
public class PostsController : ControllerBase
{
    private readonly PostService _posts;

    public PostsController(PostService posts) => _posts = posts;

    private string? CurrentUserId => User.FindFirstValue(ClaimTypes.NameIdentifier);
    private string? CurrentUserName => User.FindFirstValue(ClaimTypes.Name);
    private bool IsAdmin => User.IsInRole("admin");

    // GET /api/posts?page=1&pageSize=10&tag=tech&search=hello
    [HttpGet]
    public async Task<IActionResult> GetAll(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 10,
        [FromQuery] string? tag = null,
        [FromQuery] string? search = null,
        [FromQuery] string? authorId = null)
    {
        var result = await _posts.GetPostsAsync(page, pageSize, tag, search, authorId, CurrentUserId);
        return Ok(result);
    }

    // GET /api/posts/my — current user's posts (all statuses)
    [Authorize]
    [HttpGet("my")]
    public async Task<IActionResult> GetMine(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 10)
    {
        var result = await _posts.GetMyPostsAsync(CurrentUserId!, page, pageSize);
        return Ok(result);
    }

    // GET /api/posts/{slug}
    [HttpGet("{slug}")]
    public async Task<IActionResult> GetBySlug(string slug)
    {
        var post = await _posts.GetBySlugAsync(slug, CurrentUserId);
        return post == null ? NotFound() : Ok(post);
    }

    // POST /api/posts
    [Authorize]
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreatePostRequest req)
    {
        if (string.IsNullOrWhiteSpace(req.Title) || string.IsNullOrWhiteSpace(req.Content))
            return BadRequest(new { message = "Title and content are required." });

        var post = await _posts.CreateAsync(req, CurrentUserId!, CurrentUserName!);
        return CreatedAtAction(nameof(GetBySlug), new { slug = post.Slug }, post);
    }

    // PUT /api/posts/{id}
    [Authorize]
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(string id, [FromBody] UpdatePostRequest req)
    {
        var post = await _posts.UpdateAsync(id, req, CurrentUserId!, IsAdmin);
        if (post == null) return NotFound(new { message = "Post not found or access denied." });
        return Ok(post);
    }

    // DELETE /api/posts/{id}
    [Authorize]
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(string id)
    {
        var success = await _posts.DeleteAsync(id, CurrentUserId!, IsAdmin);
        if (!success) return NotFound(new { message = "Post not found or access denied." });
        return NoContent();
    }

    // POST /api/posts/{id}/like
    [Authorize]
    [HttpPost("{id}/like")]
    public async Task<IActionResult> ToggleLike(string id)
    {
        var post = await _posts.ToggleLikeAsync(id, CurrentUserId!);
        return post == null ? NotFound() : Ok(post);
    }
}
