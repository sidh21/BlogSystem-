using BlogApi.Data;
using BlogApi.DTOs;
using BlogApi.Models;
using MongoDB.Driver;

namespace BlogApi.Services;

public class AuthService
{
    private readonly MongoDbContext _db;
    private readonly JwtService _jwt;

    public AuthService(MongoDbContext db, JwtService jwt)
    {
        _db = db;
        _jwt = jwt;
    }

    public async Task<AuthResponse?> RegisterAsync(RegisterRequest req)
    {
        // Check existing
        var exists = await _db.Users
            .Find(u => u.Email == req.Email || u.Username == req.Username)
            .AnyAsync();
        if (exists) return null;

        var user = new User
        {
            Username = req.Username.Trim(),
            Email = req.Email.Trim().ToLower(),
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(req.Password),
            AvatarUrl = $"https://api.dicebear.com/7.x/initials/svg?seed={req.Username}"
        };

        await _db.Users.InsertOneAsync(user);
        var token = _jwt.GenerateToken(user);
        return new AuthResponse(token, MapUser(user));
    }

    public async Task<AuthResponse?> LoginAsync(LoginRequest req)
    {
        var user = await _db.Users
            .Find(u => u.Email == req.Email.ToLower())
            .FirstOrDefaultAsync();

        if (user == null || !BCrypt.Net.BCrypt.Verify(req.Password, user.PasswordHash))
            return null;

        var token = _jwt.GenerateToken(user);
        return new AuthResponse(token, MapUser(user));
    }

    public async Task<UserDto?> GetProfileAsync(string userId)
    {
        var user = await _db.Users.Find(u => u.Id == userId).FirstOrDefaultAsync();
        return user == null ? null : MapUser(user);
    }

    public async Task<UserDto?> UpdateProfileAsync(string userId, UpdateProfileRequest req)
    {
        var update = Builders<User>.Update
            .Set(u => u.Bio, req.Bio ?? "")
            .Set(u => u.AvatarUrl, req.AvatarUrl ?? "");

        // FIXED: Explicitly specify the generic type parameter
        var user = await _db.Users.FindOneAndUpdateAsync<User>(
            u => u.Id == userId,
            update,
            new FindOneAndUpdateOptions<User> { ReturnDocument = ReturnDocument.After }
        );

        return user == null ? null : MapUser(user);
    }

    public static UserDto MapUser(User u) =>
        new(u.Id!, u.Username, u.Email, u.Bio, u.AvatarUrl, u.Role, u.CreatedAt);
}