# TASKS.md — Phased Build Order

Do these roughly in order. Don't start Phase 2 features until Phase 1's
isolation test passes — that's the whole point of the project, and it's
easy to bury it under feature work if you skip ahead.

## Phase 0 — Environment setup (do this first, before writing app code)

- [ ] Create a Google Cloud account, activate free trial credit
- [ ] Install Docker Desktop (or Docker Engine on Linux)
- [ ] Install `gcloud` CLI locally, `gcloud auth login`
- [ ] Decide DB hosting (ADR-004) and Auth approach (ADR-005) — resolve
      these before writing code that depends on them
- [ ] Set up the repo: `frontend/`, `backend/`, `db/init/`,
      `docker-compose.yml`
- [ ] Add a named volume to the `postgres` service in `docker-compose.yml`
      (`pgdata:/var/lib/postgresql/data`) so data survives `docker-compose
      down`
- [ ] Add a `healthcheck` (`pg_isready`) to the `postgres` service, and
      `depends_on: postgres: condition: service_healthy` on the backend
      service — `depends_on` alone only waits for container start, not for
      Postgres to accept connections
- [ ] Set up a dev-mode backend config: bind-mount `./backend:/app`,
      run `nodemon`, so code changes don't require an image rebuild
      (keep this separate from the Phase 4 production Dockerfile — see
      ADR-011)

## Phase 1 — Core isolation (this is the actual project — everything else is polish)

- [ ] Write the schema: `tenants`, `users`, `projects`, `tasks`,
      `invites` tables with `tenant_id` on each; `invites.token_hash`
      instead of a plaintext token
- [ ] In `db/init/*.sql`, create a dedicated `app_user` role
      (`NOSUPERUSER NOBYPASSRLS`) with minimal grants (SELECT/INSERT/
      UPDATE/DELETE on tenant tables only) — distinct from the role that
      creates the tables
- [ ] Write RLS policies for each table, each with **both** `USING` and
      `WITH CHECK` clauses on `tenant_id`
- [ ] Run `ALTER TABLE ... FORCE ROW LEVEL SECURITY` on every
      tenant-scoped table — without this, the table owner bypasses RLS
      regardless of the policies you just wrote
- [ ] Set the backend's `DATABASE_URL` to connect as `app_user`, not the
      owner/migration role
- [ ] Backend: tenant signup endpoint (creates tenant + first admin,
      password hashed via bcrypt/argon2)
- [ ] Backend: login endpoint issuing JWT with `tenant_id`, `role` claims
- [ ] Backend: auth middleware — verifies JWT, then wraps the request in
      the atomic `BEGIN` → `SET LOCAL app.current_tenant` → queries →
      `COMMIT`/`ROLLBACK` → release pattern (see ARCHITECTURE.md §3,
      ADR-009) as a shared helper, not repeated by hand per route
- [ ] Backend: CRUD for projects and tasks, tenant-scoped via RLS (not
      via manual `WHERE` clauses — RLS should do the filtering)
- [ ] Backend: invite generation hashes the token before storing it,
      logs the raw link (stubbed email), and compares hashes on
      redemption
- [ ] **Write the isolation test**, covering `projects`, `tasks`,
      `users`, and `invites` — not just `projects`: create two tenants,
      confirm Tenant A's token cannot read/write Tenant B's resources,
      even with a guessed/known ID
- [ ] Run the isolation test **as `app_user`**, not as the DB
      owner/superuser — a test run as the owner will pass even if RLS is
      fully bypassed, since owners ignore RLS by default
- [ ] If a policy change doesn't seem to take effect, check whether you
      need `docker-compose down -v` first — `db/init/*.sql` only
      auto-applies on first volume creation, not on every restart
- [ ] Run the isolation test. If it fails, this is the bug to fix before
      anything else in the project

## Phase 2 — Usable app (only after Phase 1's test passes)

- [ ] Frontend: signup, login, project list, task list, create/edit forms
- [ ] Invite flow: admin generates invite token, stub the email (log the
      link instead of sending it), new user accepts and sets a password
- [ ] Role enforcement: Employee can't delete projects, Manager can,
      Admin can do everything — enforced server-side, not just hidden in UI
- [ ] Minimal dashboard: project count, task counts by status, team size

## Phase 3 — Local dev polish

- [ ] `docker-compose up` brings up the whole stack with no manual steps
      beyond copying `.env.example` to `.env`
- [ ] `.env.example` documents both `DATABASE_URL` values if you're
      keeping owner and `app_user` connection strings separate for
      migrations vs. runtime
- [ ] README with setup instructions someone else could follow cold

## Phase 4 — Deploy (do this last, once Phase 1–3 work locally)

- [ ] Build production Dockerfile for backend (multi-stage, no dev deps) —
      distinct from the Phase 0 dev-mode config
- [ ] Provision the database per ADR-004's decision
- [ ] Confirm `FORCE ROW LEVEL SECURITY` and the `app_user` role/grants
      exist in the deployed database, not just locally — a fresh
      Cloud SQL/Supabase/Neon instance needs the same `db/init/*.sql`
      bootstrap applied
- [ ] `gcloud run deploy` for backend
- [ ] Deploy frontend (Cloud Run as static container, or Firebase
      Hosting if using Firebase Auth already)
- [ ] Re-run the isolation test against the deployed URL, not just locally
      — a passing local test doesn't guarantee the deployed config (env
      vars, connection strings, which role `DATABASE_URL` points at) is
      correct too

## Phase 5 — v2 / stretch (only if time remains)

- [ ] File upload/download via Cloud Storage
- [ ] Activity timeline on dashboard
- [ ] Anything from the original doc's feature list not yet covered

## Things to not do, at any phase

- Don't containerize per-tenant — one app instance serves all tenants
- Don't trust a `tenant_id` from the client — see AGENTS.md rule 1
- Don't let the backend connect to Postgres as the table-owning/migration
  role — see AGENTS.md rule 3 and ADR-007
- Don't write an RLS policy with only `USING` and no `WITH CHECK` — see
  AGENTS.md rule 3 and ADR-008
- Don't leave Cloud SQL running idle for days if you're on trial credit —
  stop it or use a free-tier alternative between work sessions
