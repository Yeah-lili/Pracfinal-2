# DevPulse API

Internal Tech Issue & Feature Tracker backend built with Express, TypeScript, PostgreSQL, raw SQL, bcrypt, and JWT.

This version follows the same practice structure as the `Introduction_to_express` project:

```txt
src/app.ts
src/server.ts
src/config/index.ts
src/db/index.ts
src/middleware/auth.ts
src/middleware/globalErrorHandler.ts
src/middleware/logger.ts
src/modules/auth/auth.controller.ts
src/modules/auth/auth.interface.ts
src/modules/auth/auth.route.ts
src/modules/auth/auth.service.ts
src/modules/issues/issue.controller.ts
src/modules/issues/issue.interface.ts
src/modules/issues/issue.route.ts
src/modules/issues/issue.service.ts
src/types/index.ts
src/utility/sendResponse.ts
```

## Live URL

Add your Vercel link after deployment:

```txt
https://your-vercel-app.vercel.app
```

## Features

- Register and login users
- bcrypt password hashing
- JWT authentication through `Authorization: <token>` header
- Contributor and maintainer roles
- Contributors can create issues and update only their own open issues
- Maintainers can update any issue, change workflow status, and delete issues
- Public issue list and single issue view
- Query filtering by `type` and `status`
- Query sorting by `newest` or `oldest`
- PostgreSQL with native `pg` driver only
- Raw SQL using `pool.query()`
- No ORM, no query builder, no SQL JOINs
- Vercel and NeonDB ready

## Tech Stack

- Node.js
- TypeScript
- Express.js
- PostgreSQL
- Native `pg` driver
- bcrypt
- jsonwebtoken
- Vercel
- NeonDB

## Environment Variables

Create `.env` locally:

```env
PORT=5000
CONNECTIONSTRING=your_neon_postgres_connection_string
JWT_SECRET=your_long_secret
JWT_EXPIRES_IN=7d
BCRYPT_SALT_ROUNDS=10
CORS_ORIGIN=*
NODE_ENV=development
```

For Vercel, use the same variables in Project Settings. You may use `DATABASE_URL` instead of `CONNECTIONSTRING`.

## Database Setup

Run `sql/schema.sql` in Neon SQL Editor.

## Local Setup

```bash
npm install
npm run dev
```

Build:

```bash
npm run build
npm start
```

## API Endpoints

### Auth

| Method | Endpoint | Access |
| --- | --- | --- |
| POST | `/api/auth/signup` | Public |
| POST | `/api/auth/login` | Public |

### Issues

| Method | Endpoint | Access |
| --- | --- | --- |
| POST | `/api/issues` | Authenticated |
| GET | `/api/issues?sort=newest&type=bug&status=open` | Public |
| GET | `/api/issues/:id` | Public |
| PATCH | `/api/issues/:id` | Maintainer any issue; contributor own open issue |
| PATCH | `/api/issues/:id/status` | Maintainer only |
| DELETE | `/api/issues/:id` | Maintainer only |

## Request Examples

### Signup

```json
{
  "name": "John Doe",
  "email": "john.doe@devpulse.com",
  "password": "securePassword123",
  "role": "contributor"
}
```

### Login

```json
{
  "email": "john.doe@devpulse.com",
  "password": "securePassword123"
}
```

### Create Issue

```json
{
  "title": "Database connection timeout under load",
  "description": "Pool exhausts after 50+ concurrent queries, causing 500 errors",
  "type": "bug"
}
```

### Update Issue

```json
{
  "title": "Updated database pool issue",
  "description": "Updated description with reproduction steps and logs",
  "type": "bug"
}
```

### Update Issue Status

```json
{
  "status": "in_progress"
}
```

## Deployment to Vercel

1. Push this project to GitHub.
2. Create a NeonDB database.
3. Run `sql/schema.sql` in Neon.
4. Import the GitHub repo into Vercel.
5. Add environment variables in Vercel.
6. Deploy.

## Submission Checklist

```txt
GitHub Repo:      https://github.com/yourusername/devpulse-api
Live Deployment:  https://your-vercel-app.vercel.app
Interview Video:  your public video link
```
