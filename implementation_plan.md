# Multi-Tenant SaaS Project Management System

The goal of this project is to build a multi-tenant project management application focusing on **real tenant data isolation** at the database level using Postgres Row-Level Security (RLS). The system will ensure that one application and database can serve multiple tenants while guaranteeing that data from one tenant is completely invisible and inaccessible to any other.

## Chosen Technology Stack
- **Database**: Postgres
- **Authentication**: Email/password login issuing self-issued JWTs (bcrypt
  hashes in `users.password_hash`). Firebase Auth deferred to future work —
  see ADR-013 in DECISIONS.md.
- **Frontend**: React (using TSX/TypeScript for components)
- **Backend**: Node/Express API (JavaScript)

## Proposed Implementation Phases

### Phase 0: Environment Setup
- Initialize project structure (`frontend/`, `backend/`, `db/init/`).
- Set up `docker-compose.yml` for local development.
- Configure `postgres` service with a named volume (`pgdata:/var/lib/postgresql/data`) and health checks (`pg_isready`).
- Set up a dev-mode backend configuration (e.g., using `nodemon` and bind mounts).

### Phase 1: Core Isolation (Data Layer & Backend API)
- **Database Schema**: Create `tenants`, `users`, `projects`, `tasks`, and `invites` tables. Every table must have a `tenant_id`.
- **Database Roles**: Create an `app_user` role (`NOSUPERUSER NOBYPASSRLS`) with minimal privileges, distinct from the table owner/migration role.
- **Row-Level Security**: Write RLS policies for each table with **both** `USING` and `WITH CHECK` clauses for `tenant_id`. Apply `FORCE ROW LEVEL SECURITY`.
- **Backend Auth & Middleware**: 
  - Build tenant signup and login endpoints using Firebase Admin SDK to verify Firebase JWTs.
  - Implement a DB connection wrapper that guarantees `BEGIN` -> `SET LOCAL app.current_tenant` -> queries -> `COMMIT`/`ROLLBACK` in a single atomic connection checkout.
- **Backend CRUD APIs**: Create endpoints for projects, tasks, and invite generation (hashing the token before storage).
- **Core Testing**: Write an integration isolation test to prove Tenant A cannot read/write Tenant B's data, running as `app_user`.

### Phase 2: Usable Application (Frontend)
- Build frontend pages using React (TSX): Signup, Login, Project List, Task List, Create/Edit Forms.
- Implement the invite flow (admin generates token link, user accepts and sets password via Firebase).
- Implement role enforcement (Admin, Manager, Employee) explicitly on the backend API.
- Build a minimal dashboard showing project counts, task counts by status, and team size.

### Phase 3: Local Dev Polish
- Finalize `docker-compose up` flow so that it requires zero manual setup (other than `.env` copying).
- Update the `README.md` with explicit setup instructions.
- Ensure `.env.example` documents both `DATABASE_URL` connections (owner vs. `app_user`).

### Phase 4: Deployment
- Write a production multi-stage Dockerfile for the backend (excluding dev dependencies).
- Provision the remote database (Postgres) and apply the `db/init/*.sql` bootstrap scripts.
- Deploy the Node API and React Frontend to Google Cloud Run.
- Re-run the core isolation test against the deployed URL to ensure the environment configuration enforces RLS properly.

### Phase 5: v2 / Stretch Goals
- Implement file upload/download via Google Cloud Storage.
- Build an activity timeline on the dashboard.

## Verification Plan

### Automated Tests
- An isolation integration test will be built as part of Phase 1.
- This test will authenticate as Tenant A and attempt to access, modify, and delete resources known to belong to Tenant B.
- **Command**: `npm run test:isolation` (or similar) will run requests against the local instance connecting as `app_user`. The tests must assert `403/404` status codes, not `200`.

### Manual Verification
- Deploying to staging/production and manually logging in as multiple tenants to ensure no overlap in the frontend UI.
- Verifying through browser DevTools that attempting to mutate the `tenant_id` in requests fails or is ignored by the backend.
