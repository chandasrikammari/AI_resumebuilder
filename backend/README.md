# Resume Builder — Django Backend

REST API for the AI Resume Builder React frontend.

## Setup

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate          # Windows (use this venv to avoid global Django issues)
pip install -r requirements.txt
copy .env.example .env          # edit SECRET_KEY (32+ chars) and optional OPENAI_API_KEY
python manage.py migrate
python manage.py createsuperuser   # optional, for /admin
python manage.py runserver
```

API base URL: `http://127.0.0.1:8000/api/`

## API Overview

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/auth/health/` | No | Health check |
| POST | `/api/auth/register/` | No | Sign up `{ email, password, name? }` |
| POST | `/api/auth/login/` | No | Login `{ email, password }` → JWT tokens |
| POST | `/api/auth/refresh/` | No | Refresh access token |
| GET/PATCH | `/api/auth/me/` | Yes | Current user profile |
| GET/POST | `/api/resumes/` | Yes | List / create resumes |
| POST | `/api/resumes/upload/` | Yes | Upload PDF `{ title, file }` |
| GET/PATCH/DELETE | `/api/resumes/<uuid>/` | Yes | Resume CRUD |
| PATCH | `/api/resumes/<uuid>/visibility/` | Yes | Toggle public/private |
| POST | `/api/resumes/<uuid>/profile-image/` | Yes | Upload profile photo |
| GET | `/api/public/resumes/<uuid>/` | No | Public resume (for `/view/:id`) |
| POST | `/api/ai/enhance-summary/` | Yes | AI professional summary |
| POST | `/api/ai/enhance-experience/` | Yes | AI job description |
| POST | `/api/ai/suggest-skills/` | Yes | AI skill suggestions |

### Auth headers

```
Authorization: Bearer <access_token>
```

### Login response

```json
{
  "access": "...",
  "refresh": "..."
}
```

Use **email** as the username field for JWT login.

## Frontend integration

Point your React app to `http://127.0.0.1:8000` and send credentials with CORS (Vite `http://localhost:5173` is allowed by default).

Example create resume:

```js
const res = await fetch("http://127.0.0.1:8000/api/resumes/", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${accessToken}`,
  },
  body: JSON.stringify({ title: "My Resume" }),
});
```

Resume payloads use `_id`, `userId`, `updatedAt`, and nested `experience` / `education` / `project` arrays to match the existing frontend dummy data shape.

## AI features

Set `OPENAI_API_KEY` in `.env` for real AI responses. Without it, endpoints return sensible template fallbacks so the app still works locally.
