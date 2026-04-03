# Ink&Ether — Full Stack Blogging System

A production-ready blogging platform built with **ASP.NET Core 8**, **React.js**, and **MongoDB**.

---

## Tech Stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| Frontend   | React 18, React Router v6, Axios    |
| Backend    | ASP.NET Core 8, C#                  |
| Database   | MongoDB (via MongoDB.Driver)        |
| Auth       | JWT Bearer Tokens + BCrypt          |
| Containers | Docker + Docker Compose             |

---

## Project Structure

```
BlogSystem/
├── Backend/                        # ASP.NET Core REST API
│   ├── Controllers/
│   │   ├── AuthController.cs       # Register, Login, Profile
│   │   ├── PostsController.cs      # CRUD + Like
│   │   └── CommentsController.cs   # Comment CRUD
│   ├── Models/
│   │   └── Models.cs               # User, Post, Comment
│   ├── DTOs/
│   │   └── DTOs.cs                 # Request/Response records
│   ├── Services/
│   │   ├── JwtService.cs           # Token generation
│   │   ├── AuthService.cs          # Auth logic
│   │   ├── PostService.cs          # Post CRUD + likes
│   │   └── CommentService.cs       # Comment logic
│   ├── Data/
│   │   └── MongoDbContext.cs       # DB + indexes
│   ├── Settings/
│   │   └── MongoDbSettings.cs
│   ├── Program.cs                  # App bootstrap
│   ├── appsettings.json
│   └── Dockerfile
│
├── Frontend/                       # React SPA
│   ├── src/
│   │   ├── api/index.js            # Axios client + interceptors
│   │   ├── context/AuthContext.js  # Global auth state
│   │   ├── hooks/useData.js        # usePosts, useComments hooks
│   │   ├── components/
│   │   │   ├── Navbar.js
│   │   │   ├── PostCard.js
│   │   │   ├── Pagination.js
│   │   │   └── ProtectedRoute.js
│   │   ├── pages/
│   │   │   ├── HomePage.js         # Public feed + search + filter
│   │   │   ├── PostDetailPage.js   # Full post + comments
│   │   │   ├── EditorPage.js       # Create / Edit post
│   │   │   ├── DashboardPage.js    # My posts management
│   │   │   ├── ProfilePage.js      # Edit profile
│   │   │   ├── LoginPage.js
│   │   │   ├── RegisterPage.js
│   │   │   └── NotFoundPage.js
│   │   ├── App.js                  # Router + layout
│   │   ├── index.js
│   │   └── index.css               # Design system + all styles
│   ├── public/index.html
│   ├── nginx.conf                  # SPA routing
│   └── Dockerfile
│
└── docker-compose.yml              # One-command startup
```

---

## Quick Start

### Option A — Docker (Recommended)

```bash
# Clone / unzip the project
cd BlogSystem

# Start everything (MongoDB + API + React)
docker-compose up --build

# Access:
#   Frontend  → http://localhost:3000
#   API       → http://localhost:5000
#   Swagger   → http://localhost:5000/swagger
```

---

### Option B — Manual

#### 1. Start MongoDB

```bash
# Via Docker
docker run -d -p 27017:27017 --name blog_mongo mongo:7

# Or install MongoDB locally: https://www.mongodb.com/try/download/community
```

#### 2. Run the Backend

```bash
cd Backend

# Install dependencies
dotnet restore

# Run
dotnet run
# API: http://localhost:5000
# Swagger: http://localhost:5000/swagger
```

#### 3. Run the Frontend

```bash
cd Frontend

npm install
npm start
# App: http://localhost:3000
```

---

## API Reference

### Auth Endpoints

| Method | Route            | Auth | Description             |
|--------|------------------|------|-------------------------|
| POST   | /api/auth/register | ❌   | Create new account      |
| POST   | /api/auth/login    | ❌   | Login, receive JWT      |
| GET    | /api/auth/me       | ✅   | Get current user profile|
| PUT    | /api/auth/me       | ✅   | Update bio / avatar     |

### Post Endpoints

| Method | Route                  | Auth | Description                           |
|--------|------------------------|------|---------------------------------------|
| GET    | /api/posts             | ❌   | List published posts (paginated)      |
| GET    | /api/posts/my          | ✅   | My posts (all statuses)               |
| GET    | /api/posts/:slug       | ❌   | Get single post by slug               |
| POST   | /api/posts             | ✅   | Create new post                       |
| PUT    | /api/posts/:id         | ✅   | Update post (author or admin)         |
| DELETE | /api/posts/:id         | ✅   | Delete post + comments (author/admin) |
| POST   | /api/posts/:id/like    | ✅   | Toggle like on a post                 |

### Comment Endpoints

| Method | Route                                   | Auth | Description           |
|--------|-----------------------------------------|------|-----------------------|
| GET    | /api/posts/:postId/comments             | ❌   | List comments on post |
| POST   | /api/posts/:postId/comments             | ✅   | Add a comment         |
| DELETE | /api/posts/:postId/comments/:commentId  | ✅   | Delete own comment    |

### Query Parameters (GET /api/posts)

| Param    | Type   | Description                  |
|----------|--------|------------------------------|
| page     | int    | Page number (default: 1)     |
| pageSize | int    | Items per page (default: 10) |
| search   | string | Full-text search on title    |
| tag      | string | Filter by tag                |
| authorId | string | Filter by author             |

---

## Configuration

Edit `Backend/appsettings.json`:

```json
{
  "MongoDb": {
    "ConnectionString": "mongodb://localhost:27017",
    "DatabaseName": "BlogDb"
  },
  "Jwt": {
    "Secret": "CHANGE_THIS_TO_A_LONG_RANDOM_SECRET_32_CHARS_MIN",
    "Issuer": "BlogApi",
    "Audience": "BlogClient"
  }
}
```

Frontend API URL — set in `.env`:

```env
REACT_APP_API_URL=http://localhost:5000/api
```

---

## Features

### Public (No Login Required)
- Browse all published posts with infinite scroll / pagination
- Search posts by keyword
- Filter posts by tag
- Read full posts (view count increments)
- See comment threads

### Registered Users
- Sign up / Sign in with JWT
- Create posts with rich editor (title, content, excerpt, cover image, tags)
- Toggle draft / published status
- Preview post before publishing
- Edit or delete own posts
- Like / unlike posts
- Add and delete own comments
- View personal dashboard with stats (total posts, views, likes)
- Edit profile (bio, avatar URL)

### Admin Role
- Edit or delete any user's posts
- Delete any comment

---

## Data Models

### User
```
id, username, email, passwordHash, bio, avatarUrl, role, createdAt
```

### Post
```
id, title, slug, content, excerpt, coverImage, tags[], authorId,
authorName, published, views, likes[], createdAt, updatedAt
```

### Comment
```
id, postId, authorId, authorName, content, createdAt
```

---

## Security

- Passwords hashed with **BCrypt** (cost factor 10)
- JWT tokens expire after **7 days**
- All write operations verify ownership (authorId === userId) or admin role
- CORS restricted to `localhost:3000` / `localhost:5173`
- MongoDB indexes enforce unique emails, usernames, and slugs

---

## Learning Outcomes

By studying this project, trainees will understand:

1. **REST API Design** — resource-based routing, HTTP status codes, pagination
2. **JWT Authentication** — token generation, middleware, protected routes
3. **MongoDB with .NET** — driver setup, BSON models, index creation, LINQ-style queries
4. **React Architecture** — context API, custom hooks, protected routes, SPA routing
5. **Multi-user CRUD** — ownership checks, role-based access control
6. **State Management** — loading states, optimistic UI, error handling
7. **Docker** — multi-container apps with Compose, environment variables
