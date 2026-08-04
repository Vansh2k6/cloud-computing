# PRD — Multi-Tenant SaaS Project Management System

Status: Draft v1
Owner: (you)
Last updated: 2026-08-02

## 1. Problem

Companies need project management software. Instead of every company hosting
its own instance, one application serves many companies ("tenants") from a
single codebase and a single running deployment. Each tenant's data must be
completely invisible to every other tenant, even though they share the same
database and application servers.

This is a learning project. The primary thing being demonstrated is **real
tenant data isolation**, not feature breadth. A project with 3 features and
provably leak-proof isolation is a better deliverable than one with 10
features and isolation that only works by convention.

## 2. Goals (in priority order)

1. Prove tenant isolation at the database level (not just "we filter by
   tenant_id in the app code" — that's a promise, not a guarantee). This
   includes proving the app's own DB connection cannot bypass RLS — see §6.
2. Support the minimum workflow: a company signs up, an admin invites
   users, users create projects and tasks scoped to their tenant only.
3. Deploy it somewhere real (Cloud Run + a Postgres instance), even if the
   only "traffic" is you and 2-3 test tenants.
4. Everything else (files, dashboard metrics, deadlines/priority polish)
   is explicitly secondary — build only after #1–3 work.

## 3. Non-goals (v1)

- Billing / subscription tiers (the `Subscription` field exists in the
  schema as a string, nothing is enforced against it)
- Real email delivery for invites (stub it — log the invite link instead;
  the token itself is still hashed at rest, see ARCHITECTURE.md §4)
- Mobile app / responsive polish beyond "usable"
- Horizontal scaling, load testing, or performance tuning
- Supporting more than a handful of concurrent test tenants

## 4. Users & Roles

| Role | Can do |
|---|---|
| Admin | Everything in their own tenant: invite/remove users, manage all projects/tasks, view dashboard |
| Manager | Create/edit projects and tasks within their tenant, assign tasks |
| Employee | View assigned tasks, update task status/progress |

A user belongs to exactly one tenant. There is no cross-tenant user.

## 5. Core Features (v1 scope)

### 5.1 Tenant onboarding
- Company registers → creates a Tenant row + first Admin user
- Admin invites additional users via an invite link (token-based, expires,
  token stored hashed — see ARCHITECTURE.md §4)

### 5.2 Auth
- Email/password login
- JWT issued on login containing `user_id`, `tenant_id`, `role` as claims
- `tenant_id` in the JWT is the *only* source of truth for which tenant a
  request belongs to — never trust a tenant_id sent in a URL, body, or
  query param from the client

### 5.3 Projects
- Create / edit / delete / list — scoped to the caller's tenant only
- Status field (e.g. active / completed / archived)

### 5.4 Tasks
- Create / assign / edit — scoped to the caller's tenant, tied to a project
- Priority, deadline, status/progress

### 5.5 Dashboard (v1: minimal)
- Count of projects, count of completed/pending tasks, team member count
- No activity timeline in v1 — that's a v2 feature

### 5.6 Deferred to v2
- File upload/download (Cloud Storage)
- Activity timeline
- Anything billing-related

## 6. Success criteria (how you know it's done)

- [ ] Two test tenants exist with overlapping data (both have a project
      called "Website Redesign", both have a user named "Alex")
- [ ] Logged in as Tenant A, there is **no way** — not via UI, not via
      direct API call with a guessed ID, not via browser devtools — to
      read or modify Tenant B's data
- [ ] This is provable by a specific test, run against **every**
      tenant-scoped table (`projects`, `tasks`, `users`, `invites` — not
      just `projects`): authenticate as Tenant A, issue an API request for
      a resource ID known to belong to Tenant B, confirm a 403/404, not a
      200 with someone else's data
- [ ] The isolation test is run with the app's database connection using
      the restricted `app_user` role (see ARCHITECTURE.md §3a), not the
      table-owning/migration role — a test run as the owner role will pass
      even if RLS is completely bypassed in production, because owners
      ignore RLS by default
- [ ] The app runs via `docker-compose up` locally with zero manual setup
      beyond `.env` values
- [ ] The app is reachable at a public Cloud Run URL
- [ ] The isolation test above is re-run against the deployed URL, not
      just locally — a passing local test doesn't guarantee the deployed
      environment's roles, connection strings, or `FORCE ROW LEVEL
      SECURITY` settings match what was tested

## 7. Open questions

- Postgres via Cloud SQL (real GCP-native, costs credit while idle) vs.
  Supabase/Neon free tier (not GCP-native, zero idle cost) — decide before
  burning trial credit. See DECISIONS.md.
- Whether the assignment/rubric requires 100% GCP-native services or just
  "a cloud deployment demonstrating the concepts" — you need to check this,
  I can't see your rubric.
