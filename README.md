# 🎬 RebaNow — Movie Streaming Platform

A full-stack movie streaming platform where admins upload Kinyarwanda-translated movies and users browse/watch without accounts.

## 📁 Project Structure

```
rebaNoe/
├── index.html              # Movie watch/detail page (public)
├── search.html             # Browse & search movies (public)
├── watch.html              # Comment page (public)
├── contact.html            # WhatsApp join page (public)
├── js/
│   └── api.js              # Shared frontend API client
├── admin/
│   ├── login.html          # Admin login
│   ├── dashboard.html      # Upload dashboard
│   ├── manage.html         # Manage all uploads
│   └── js/
│       └── adminApi.js     # Admin API client
└── backend/
    ├── package.json
    ├── .env                # Environment config
    ├── .env.example
    ├── .gitignore
    ├── database/
    │   └── schema.sql      # Full database schema
    └── src/
        ├── server.js       # Express entry point
        ├── config/
        │   └── database.js # MySQL connection pool
        ├── controllers/
        │   ├── moviesController.js
        │   ├── categoriesController.js
        │   ├── translatorsController.js
        │   ├── searchController.js
        │   ├── commentsController.js
        │   └── adminController.js
        ├── middleware/
        │   ├── auth.js         # JWT authentication
        │   ├── errorHandler.js # Global error handling
        │   └── validate.js     # Input validation
        ├── routes/
        │   ├── publicRoutes.js # Public API routes
        │   └── adminRoutes.js  # Admin API routes (auth required)
        ├── utils/
        │   └── helpers.js      # Slug, pagination, formatting
        └── database/
            └── seed.js         # Database seeder script
```

## 🚀 Quick Start

### Prerequisites

- **Node.js** v18+ and npm
- **MySQL** 8.0+ or MariaDB 10.5+

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Configure Database

Edit `backend/.env` with your MySQL credentials:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=rebanow
```

### 3. Seed Database

```bash
cd backend
npm run seed
```

This creates all tables and inserts sample data including:
- 10 sample movies
- 7 categories
- 4 translators
- Quality files (480p, 720p, 1080p)
- Sample comments
- Admin user: `admin@rebanow.rw` / `admin123`

### 4. Start Backend Server

```bash
cd backend
npm run dev    # Development (with auto-reload)
# or
npm start      # Production
```

Server runs at `http://localhost:3000`

### 5. Serve Frontend

Use any static file server for the frontend files:

```bash
# Using VS Code Live Server extension (recommended)
# Or using Python:
python3 -m http.server 8080

# Or using npx:
npx serve -p 8080
```

Open `http://localhost:8080/search.html` to browse movies.

## 🔌 API Endpoints

### Public API

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| GET | `/api/movies` | List all published movies |
| GET | `/api/movies/trending` | Top movies by views |
| GET | `/api/movies/latest` | Most recently added |
| GET | `/api/movies/featured` | Featured/hero movies |
| GET | `/api/movies/:id` | Single movie with details |
| POST | `/api/movies/:id/view` | Record a view |
| GET | `/api/movies/:id/stream` | Get streaming URLs |
| GET | `/api/movies/:id/comments` | Get comments |
| POST | `/api/movies/:id/comments` | Add a comment |
| GET | `/api/categories` | List all categories |
| GET | `/api/categories/:id/movies` | Movies by category |
| GET | `/api/translators` | List all translators |
| GET | `/api/translators/:id/movies` | Movies by translator |
| GET | `/api/search?q=keyword` | Search movies |

### Admin API (requires JWT token)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/admin/login` | Admin login |
| GET | `/api/admin/stats` | Dashboard statistics |
| GET | `/api/admin/movies` | List all movies (inc. pending) |
| GET | `/api/admin/movies/:id` | Get movie for editing |
| POST | `/api/admin/movies` | Create movie |
| PUT | `/api/admin/movies/:id` | Update movie |
| DELETE | `/api/admin/movies/:id` | Delete movie |
| GET | `/api/admin/qualities` | List quality options |
| POST | `/api/admin/categories` | Create category |
| PUT | `/api/admin/categories/:id` | Update category |
| DELETE | `/api/admin/categories/:id` | Delete category |
| POST | `/api/admin/translators` | Create translator |
| PUT | `/api/admin/translators/:id` | Update translator |
| DELETE | `/api/admin/translators/:id` | Delete translator |

### Search with Filters

```
GET /api/search?q=action&category=Action&year=2025&translator=Manzi Diane&sort=Rating&page=1&limit=20
```

## 🗄 Database Schema

### Tables

- **categories** — Movie genres (Action, Drama, etc.)
- **translators** — Kinyarwanda translators
- **qualities** — Video quality levels (480p, 720p, 1080p)
- **movies** — Core movie data with foreign keys to category/translator
- **movie_files** — Quality-specific streaming/download URLs per movie
- **movie_views** — View analytics (IP, user agent, timestamp)
- **admin_users** — Admin authentication
- **comments** — User comments on movies

### Key Relationships

- `movies.category_id` → `categories.id`
- `movies.translator_id` → `translators.id`
- `movie_files.movie_id` → `movies.id` (CASCADE delete)
- `movie_files.quality_id` → `qualities.id`
- `comments.movie_id` → `movies.id` (CASCADE delete)

## 🔐 Security

- **Helmet** — Security headers
- **CORS** — Configured for separate public/admin origins
- **Rate Limiting** — 100 req/15min (API), 10 req/15min (login)
- **JWT Authentication** — Admin routes protected
- **Role-based Access** — Admin vs Uploader roles
- **Input Validation** — express-validator ready
- **SQL Injection Prevention** — Parameterized queries via mysql2
- **Password Hashing** — bcryptjs

## 🏗 Architecture Decisions

### Why Node.js + Express?

- Fast I/O for streaming metadata
- JavaScript full-stack consistency
- Large ecosystem for media handling
- Easy deployment on any VPS

### Separation of Concerns

- **Public site** and **Admin portal** are separate HTML apps
- Both connect to the **same backend API**
- Admin routes require JWT authentication
- Public routes are open (no user accounts needed)

### Scalability Recommendations

1. **CDN** — Serve poster/backdrop images via CDN (Cloudflare, AWS CloudFront)
2. **Video Streaming** — Use HLS/DASH with a dedicated media server (nginx-rtmp, AWS MediaConvert)
3. **Caching** — Add Redis for API response caching
4. **Database** — Add read replicas for high-traffic queries
5. **Search** — Migrate to Elasticsearch for advanced full-text search
6. **File Storage** — Use S3/MinIO for poster and video file storage
7. **Load Balancing** — PM2 cluster mode or Kubernetes for horizontal scaling

## 📋 Admin Credentials (Development)

```
Email:    admin@rebanow.rw
Password: admin123
```

⚠️ **Change these in production!**
