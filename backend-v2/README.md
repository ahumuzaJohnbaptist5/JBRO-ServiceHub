# JBRO ServiceHub — Level 2 secure backend

This is the **next-version backend** for the Codveda internship. It runs independently of `backend/` (the validated Level 1 demo). It introduces persistent PostgreSQL storage with Prisma and JWT bearer authentication.

## Requirements

- Node.js 20 or newer
- PostgreSQL running locally
- A **new, empty** PostgreSQL database named `jbro_servicehub`

## One-time setup (Windows PowerShell)

In PostgreSQL (pgAdmin Query Tool or psql, using a user with database-creation permission):

```sql
CREATE DATABASE jbro_servicehub;
```

Then, from the repository root:

```powershell
cd backend-v2
npm install
Copy-Item .env.example .env
```

Edit `backend-v2/.env` to set your own PostgreSQL connection URL and secret. Generate a strong secret using PowerShell:

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Paste the result as `JWT_SECRET` in `.env` and **never commit this file**.

```powershell
npx prisma migrate dev --name init
npm run db:generate
npm test
npm run dev
```

The server listens on http://localhost:5001 by default. The Prisma migration command creates tables and indexes from `prisma/schema.prisma`. **Commit generated migration SQL** after verifying it locally; migrations have not yet been run here, and a live database connection has not been tested.

## Auth endpoints

| Method | Path | Access |
| --- | --- | --- |
| POST | /api/auth/register | Public, creates CUSTOMER only |
| POST | /api/auth/login | Public, returns 1-hour JWT |
| GET | /api/auth/me | Authenticated |

Example JSON for registration:

```json
{ "name": "Demo User", "email": "demo@example.test", "password": "OnlyForDemo123!" }
```

Example login:

```json
{ "email": "demo@example.test", "password": "OnlyForDemo123!" }
```

Send the returned token on protected requests as `Authorization: Bearer YOUR_TOKEN`. The token is **not stored by this backend** and has a 1-hour expiry. For the upcoming React login integration, keep it in short-lived app memory rather than localStorage; a production system needs a fuller session/refresh-token strategy.

## Repair endpoints and permissions

| Method | Path | CUSTOMER | TECHNICIAN | ADMIN |
| --- | --- | --- | --- | --- |
| GET | /api/repairs | Own | All | All |
| GET | /api/repairs/:id | Own | All | All |
| POST | /api/repairs | Create | Create | Create |
| PUT | /api/repairs/:id | No | Yes | Yes |
| DELETE | /api/repairs/:id | No | No | Yes |

Public signup can **never** choose a privileged role. For a local development demo, an existing customer account can be promoted through a controlled PostgreSQL admin session, for example:

```sql
UPDATE "User" SET role = 'TECHNICIAN' WHERE email = 'demo@example.test';
```

Do not expose any public role-change route. Prisma creates the tables `User` and `Repair` by default.

Repairs are tied to their registered owner. `GET /api/repairs` currently returns at most the newest 200 records. This is an internship exercise, not a production-hardened identity or ticketing service.

## Important integration note

**Keep the existing Level 1 backend on port 5000** when using `frontend/` or `react-frontend/`. Those frontends do not yet have login screens or attach bearer tokens. The next integration step is adding React authentication and pointing its Vite proxy to the new backend (port 5001).

Security work still required before any public deployment includes rate limits, password reset/email verification, security headers, HTTPS, audit logs, more exhaustive input validation, credential rotation, token revocation and production-grade account administration. Do not enter real customers or passwords in this learning environment.
