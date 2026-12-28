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

## Level 2 Task 1 — React frontend (Vite)

The original `frontend/` remains available for Level 1 evidence. The new component-based dashboard lives in `react-frontend/`.

Start the backend in the first terminal:

```powershell
cd backend
npm install
npm run dev
```

Open a second terminal from the repository root:

```powershell
cd react-frontend
npm install
npm run dev
```

Open the local address shown by Vite (typically http://localhost:5173). Vite proxies requests beginning with `/api` to Express on port 5000.

The React frontend implements reusable components, hooks-based state, dynamic API calls, loading/error states, create/delete operations, status updates, and responsive layouts. Use `npm run build` inside `react-frontend` to check the production bundle.

**Important:** The backend currently stores repairs only in memory, and access is not yet authenticated. Keep all data synthetic until database persistence and authentication are added in subsequent tasks.
