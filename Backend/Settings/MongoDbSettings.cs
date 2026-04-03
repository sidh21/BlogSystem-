namespace BlogApi.Settings;

public class MongoDbSettings
{
    public string ConnectionString { get; set; } = "mongodb://localhost:27017";
    public string DatabaseName { get; set; } = "BlogDb";
    public string UsersCollection { get; set; } = "users";
    public string PostsCollection { get; set; } = "posts";
    public string CommentsCollection { get; set; } = "comments";
}
