using MongoDB.Driver;
using BlogApi.Models;
using BlogApi.Settings;
using Microsoft.Extensions.Options;

namespace BlogApi.Data;

public class MongoDbContext
{
    private readonly IMongoDatabase _database;

    public MongoDbContext(IOptions<MongoDbSettings> settings)
    {
        var client = new MongoClient(settings.Value.ConnectionString);
        _database = client.GetDatabase(settings.Value.DatabaseName);

        // Create indexes
        CreateIndexes(settings.Value);
    }

    public IMongoCollection<User> Users =>
        _database.GetCollection<User>("users");

    public IMongoCollection<Post> Posts =>
        _database.GetCollection<Post>("posts");

    public IMongoCollection<Comment> Comments =>
        _database.GetCollection<Comment>("comments");

    private void CreateIndexes(MongoDbSettings settings)
    {
        // Users: unique email and username
        var userIndexes = Users.Indexes;
        userIndexes.CreateOne(new CreateIndexModel<User>(
            Builders<User>.IndexKeys.Ascending(u => u.Email),
            new CreateIndexOptions { Unique = true }));
        userIndexes.CreateOne(new CreateIndexModel<User>(
            Builders<User>.IndexKeys.Ascending(u => u.Username),
            new CreateIndexOptions { Unique = true }));

        // Posts: unique slug, index on authorId
        var postIndexes = Posts.Indexes;
        postIndexes.CreateOne(new CreateIndexModel<Post>(
            Builders<Post>.IndexKeys.Ascending(p => p.Slug),
            new CreateIndexOptions { Unique = true }));
        postIndexes.CreateOne(new CreateIndexModel<Post>(
            Builders<Post>.IndexKeys.Ascending(p => p.AuthorId)));

        // Comments: index on postId
        Comments.Indexes.CreateOne(new CreateIndexModel<Comment>(
            Builders<Comment>.IndexKeys.Ascending(c => c.PostId)));
    }
}
