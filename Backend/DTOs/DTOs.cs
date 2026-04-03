namespace BlogApi.DTOs;

// ─── Auth ─────────────────────────────────────────────────────────────────────
public record RegisterRequest(string Username, string Email, string Password);
public record LoginRequest(string Email, string Password);
public record AuthResponse(string Token, UserDto User);

// ─── User ─────────────────────────────────────────────────────────────────────
public record UserDto(string Id, string Username, string Email, string Bio, string AvatarUrl, string Role, DateTime CreatedAt);
public record UpdateProfileRequest(string? Bio, string? AvatarUrl);

// ─── Post ─────────────────────────────────────────────────────────────────────
public record CreatePostRequest(
    string Title,
    string Content,
    string Excerpt,
    string CoverImage,
    List<string> Tags,
    bool Published
);

public record UpdatePostRequest(
    string? Title,
    string? Content,
    string? Excerpt,
    string? CoverImage,
    List<string>? Tags,
    bool? Published
);

public record PostDto(
    string Id,
    string Title,
    string Slug,
    string Content,
    string Excerpt,
    string CoverImage,
    List<string> Tags,
    string AuthorId,
    string AuthorName,
    bool Published,
    int Views,
    int LikesCount,
    bool IsLikedByCurrentUser,
    DateTime CreatedAt,
    DateTime UpdatedAt
);

// ─── Comment ─────────────────────────────────────────────────────────────────
public record CreateCommentRequest(string Content);

public record CommentDto(
    string Id,
    string PostId,
    string AuthorId,
    string AuthorName,
    string Content,
    DateTime CreatedAt
);

// ─── Pagination ──────────────────────────────────────────────────────────────
public record PagedResult<T>(List<T> Items, long Total, int Page, int PageSize);
