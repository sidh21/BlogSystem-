using BlogApi.Data;
using BlogApi.DTOs;
using BlogApi.Models;
using MongoDB.Driver;

namespace BlogApi.Services;

public class CommentService
{
    private readonly MongoDbContext _db;

    public CommentService(MongoDbContext db) => _db = db;

    private static CommentDto MapComment(Comment c) =>
        new(c.Id!, c.PostId, c.AuthorId, c.AuthorName, c.Content, c.CreatedAt);

    public async Task<List<CommentDto>> GetByPostAsync(string postId)
    {
        var comments = await _db.Comments
            .Find(c => c.PostId == postId)
            .SortBy(c => c.CreatedAt)
            .ToListAsync();

        return comments.Select(MapComment).ToList();
    }

    public async Task<CommentDto> CreateAsync(string postId, CreateCommentRequest req, string authorId, string authorName)
    {
        var comment = new Comment
        {
            PostId = postId,
            AuthorId = authorId,
            AuthorName = authorName,
            Content = req.Content
        };

        await _db.Comments.InsertOneAsync(comment);
        return MapComment(comment);
    }

    public async Task<bool> DeleteAsync(string commentId, string userId, bool isAdmin)
    {
        var comment = await _db.Comments.Find(c => c.Id == commentId).FirstOrDefaultAsync();
        if (comment == null) return false;
        if (comment.AuthorId != userId && !isAdmin) return false;

        await _db.Comments.DeleteOneAsync(c => c.Id == commentId);
        return true;
    }
}
