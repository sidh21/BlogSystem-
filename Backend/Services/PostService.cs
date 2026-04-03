using BlogApi.Data;
using BlogApi.DTOs;
using BlogApi.Models;
using MongoDB.Driver;
using System.Text.RegularExpressions;

namespace BlogApi.Services;

public class PostService
{
    private readonly MongoDbContext _db;

    public PostService(MongoDbContext db) => _db = db;

    // ─── Helpers ─────────────────────────────────────────────────────────────
    private static string GenerateSlug(string title)
    {
        var slug = title.ToLower().Trim();
        slug = Regex.Replace(slug, @"[^a-z0-9\s-]", "");
        slug = Regex.Replace(slug, @"\s+", "-");
        slug = Regex.Replace(slug, @"-+", "-");
        return $"{slug}-{Guid.NewGuid().ToString()[..8]}";
    }

    private static PostDto MapPost(Post p, string? currentUserId = null) =>
        new(
            p.Id!, p.Title, p.Slug, p.Content, p.Excerpt, p.CoverImage, p.Tags,
            p.AuthorId, p.AuthorName, p.Published, p.Views,
            p.Likes.Count,
            currentUserId != null && p.Likes.Contains(currentUserId),
            p.CreatedAt, p.UpdatedAt
        );

    // ─── Public: List posts ───────────────────────────────────────────────────
    public async Task<PagedResult<PostDto>> GetPostsAsync(
        int page, int pageSize, string? tag, string? search, string? authorId, string? currentUserId)
    {
        var builder = Builders<Post>.Filter;
        var filter = builder.Eq(p => p.Published, true);

        if (!string.IsNullOrEmpty(tag))
            filter &= builder.AnyEq(p => p.Tags, tag);

        if (!string.IsNullOrEmpty(search))
        {
            var regex = new MongoDB.Bson.BsonRegularExpression(search, "i");
            filter &= builder.Or(
                builder.Regex(p => p.Title, regex),
                builder.Regex(p => p.Excerpt, regex)
            );
        }

        if (!string.IsNullOrEmpty(authorId))
            filter &= builder.Eq(p => p.AuthorId, authorId);

        var total = await _db.Posts.CountDocumentsAsync(filter);
        var posts = await _db.Posts
            .Find(filter)
            .SortByDescending(p => p.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Limit(pageSize)
            .ToListAsync();

        return new PagedResult<PostDto>(
            posts.Select(p => MapPost(p, currentUserId)).ToList(),
            total, page, pageSize
        );
    }

    // ─── Get by slug ──────────────────────────────────────────────────────────
    public async Task<PostDto?> GetBySlugAsync(string slug, string? currentUserId)
    {
        var post = await _db.Posts.Find(p => p.Slug == slug).FirstOrDefaultAsync();
        if (post == null) return null;

        // Increment views
        await _db.Posts.UpdateOneAsync(
            p => p.Id == post.Id,
            Builders<Post>.Update.Inc(p => p.Views, 1)
        );
        post.Views++;

        return MapPost(post, currentUserId);
    }

    // ─── Get by id ────────────────────────────────────────────────────────────
    public async Task<PostDto?> GetByIdAsync(string id, string? currentUserId)
    {
        var post = await _db.Posts.Find(p => p.Id == id).FirstOrDefaultAsync();
        return post == null ? null : MapPost(post, currentUserId);
    }

    // ─── Author: my posts (all statuses) ─────────────────────────────────────
    public async Task<PagedResult<PostDto>> GetMyPostsAsync(string authorId, int page, int pageSize)
    {
        var filter = Builders<Post>.Filter.Eq(p => p.AuthorId, authorId);
        var total = await _db.Posts.CountDocumentsAsync(filter);
        var posts = await _db.Posts
            .Find(filter)
            .SortByDescending(p => p.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Limit(pageSize)
            .ToListAsync();

        return new PagedResult<PostDto>(
            posts.Select(p => MapPost(p, authorId)).ToList(),
            total, page, pageSize
        );
    }

    // ─── Create ───────────────────────────────────────────────────────────────
    public async Task<PostDto> CreateAsync(CreatePostRequest req, string authorId, string authorName)
    {
        var post = new Post
        {
            Title = req.Title,
            Slug = GenerateSlug(req.Title),
            Content = req.Content,
            Excerpt = req.Excerpt.Length > 0 ? req.Excerpt
                      : req.Content.Length > 200 ? req.Content[..200] + "..." : req.Content,
            CoverImage = req.CoverImage,
            Tags = req.Tags,
            AuthorId = authorId,
            AuthorName = authorName,
            Published = req.Published
        };

        await _db.Posts.InsertOneAsync(post);
        return MapPost(post, authorId);
    }

    // ─── Update ───────────────────────────────────────────────────────────────
    public async Task<PostDto?> UpdateAsync(string id, UpdatePostRequest req, string userId, bool isAdmin)
    {
        var post = await _db.Posts.Find(p => p.Id == id).FirstOrDefaultAsync();
        if (post == null) return null;
        if (post.AuthorId != userId && !isAdmin) return null; // forbidden

        var update = Builders<Post>.Update.Set(p => p.UpdatedAt, DateTime.UtcNow);

        if (req.Title != null) update = update.Set(p => p.Title, req.Title);
        if (req.Content != null) update = update.Set(p => p.Content, req.Content);
        if (req.Excerpt != null) update = update.Set(p => p.Excerpt, req.Excerpt);
        if (req.CoverImage != null) update = update.Set(p => p.CoverImage, req.CoverImage);
        if (req.Tags != null) update = update.Set(p => p.Tags, req.Tags);
        if (req.Published.HasValue) update = update.Set(p => p.Published, req.Published.Value);

        // FIXED: Explicitly specify the generic type parameter
        var updated = await _db.Posts.FindOneAndUpdateAsync<Post>(
            p => p.Id == id,
            update,
            new FindOneAndUpdateOptions<Post> { ReturnDocument = ReturnDocument.After }
        );

        return updated == null ? null : MapPost(updated, userId);
    }

    // ─── Delete ───────────────────────────────────────────────────────────────
    public async Task<bool> DeleteAsync(string id, string userId, bool isAdmin)
    {
        var post = await _db.Posts.Find(p => p.Id == id).FirstOrDefaultAsync();
        if (post == null) return false;
        if (post.AuthorId != userId && !isAdmin) return false;

        await _db.Posts.DeleteOneAsync(p => p.Id == id);
        await _db.Comments.DeleteManyAsync(c => c.PostId == id);
        return true;
    }

    // ─── Like / Unlike ────────────────────────────────────────────────────────
    public async Task<PostDto?> ToggleLikeAsync(string id, string userId)
    {
        var post = await _db.Posts.Find(p => p.Id == id).FirstOrDefaultAsync();
        if (post == null) return null;

        UpdateDefinition<Post> update;
        if (post.Likes.Contains(userId))
            update = Builders<Post>.Update.Pull(p => p.Likes, userId);
        else
            update = Builders<Post>.Update.Push(p => p.Likes, userId);

        // FIXED: Explicitly specify the generic type parameter
        var updated = await _db.Posts.FindOneAndUpdateAsync<Post>(
            p => p.Id == id,
            update,
            new FindOneAndUpdateOptions<Post> { ReturnDocument = ReturnDocument.After }
        );

        return updated == null ? null : MapPost(updated, userId);
    }
}