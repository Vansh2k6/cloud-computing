# Task List

## Phase 0 — Environment setup
- [x] Initialize project structure (`frontend/`, `backend/`, `db/init/`).
- [x] Set up `docker-compose.yml` for local development.
- [x] Configure `postgres` service with a named volume and health checks.
- [x] Set up dev-mode backend config (`nodemon` and bind mounts).

## Phase 1 — Core isolation
- [x] Write the schema: `tenants`, `users`, `projects`, `tasks`, `invites` tables.
- [x] Create `app_user` role in `db/init/*.sql`.
- [x] Write RLS policies for each table (`USING` and `WITH CHECK`).
- [x] Apply `FORCE ROW LEVEL SECURITY`.
- [x] Set backend `DATABASE_URL` to `app_user`.
- [x] Build tenant signup and login endpoints (Firebase Auth).
- [x] Build auth middleware for JWT verification and DB context (`SET LOCAL app.current_tenant`).
- [x] Build CRUD for projects and tasks.
- [x] Build invite generation (hashed tokens).
- [x] Write and run the isolation test as `app_user`.

## Phase 2 — Usable app
- [ ] Build React (TSX) frontend: Signup, Login, Lists, Forms.
- [ ] Implement the invite flow on the frontend.
- [ ] Enforce roles server-side.
- [ ] Build minimal dashboard.

## Phase 3 — Local dev polish
- [ ] Validate `docker-compose up` whole stack.
- [ ] Update `README.md` with setup instructions.
- [ ] Document `.env.example`.

## Phase 4 — Deploy
- [ ] Build production Dockerfile for backend.
- [ ] Provision the database.
- [ ] Deploy backend and frontend to Cloud Run.
- [ ] Re-run isolation test against deployed URL.

## Phase 5 — v2 / stretch
- [ ] File upload/download.
- [ ] Activity timeline.
