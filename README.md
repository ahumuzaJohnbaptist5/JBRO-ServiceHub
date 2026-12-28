# JBRO ServiceHub

A computer repair and service management system developed for the Codveda Full-Stack Development Internship.

## Internship roadmap
- Level 1: development environment, REST API, HTML/CSS/JavaScript frontend
- Level 2: React frontend, JWT authentication and authorization, PostgreSQL integration
- Level 3: full-stack deployment, Socket.io communication, GraphQL

## Requirements
Node.js 18 or newer and npm.

## Run the Level 1 backend

```powershell
cd backend
npm install
Copy-Item .env.example .env
npm run dev
```

Visit http://localhost:5000 to verify the server. Run `npm test` to execute API tests.

## API routes

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | / | Welcome message |
| GET | /api/repairs | List repairs |
| GET | /api/repairs/:id | Get one repair |
| POST | /api/repairs | Create repair |
| PUT | /api/repairs/:id | Update repair |
| DELETE | /api/repairs/:id | Delete repair |

Example POST body:

```json
{
  "customerName": "Test Customer",
  "device": "HP EliteBook 840 G2",
  "issue": "No power"
}
```

Allowed status values: `pending`, `in_progress`, `completed`.

**Note:** Level 1 stores records in memory. Records reset on server restart. PostgreSQL persistence and authentication will be implemented in later levels. Do not store real customer details in this demo.
