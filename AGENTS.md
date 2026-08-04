# AGENTS.md

Instructions for any AI coding agent (Claude Code or otherwise) working in
this repository. Read this before writing or editing code. The rules below
exist because they're the specific mistakes that break tenant isolation in
a project like this — not generic best practices.

## Non-negotiable rules

1. **Never accept `tenant_id` from client input.** Not from the URL, not
   from the request body, not from a query param, not from a hidden form
   field. The only valid source of `tenant_id` for any request is the
   verified JWT. If you find yourself writing
   `req.body.tenant_id` or `req.query.tenantId` anywhere outside the auth
   middleware itself, stop — that's the exact bug this project exists to
   avoid.

2. **Every new table must have a `tenant_id` column and an RLS policy**,
   even if it's a child of a table that already has one (e.g. `tasks`
   still gets its own `tenant_id`, not just a join through `projects`).
   No exceptions without writing down why in DECISIONS.md.

3. **RLS is not enforced by default for the role that owns the tables.**
   Postgres table owners bypass RLS regardless of policies unless you
   explicitly opt in. This means:
   - The app **never** connects to the database as the migration/owner
     role. Create a separate `app_user` role with `NOSUPERUSER
     NOBYPASSRLS`, `GRANT` it only the privileges it needs, and point
     `DATABASE_URL` at it.
   - Run `ALTER TABLE <table> FORCE ROW LEVEL SECURITY` on every
     tenant-scoped table. Without this, the owner role — including
     whatever ran your `db/init/*.sql` — ignores policies silently. No
     error, no warning, just rows that shouldn't be visible.
   - Every policy needs both a `USING` clause (controls what's readable)
     and a `WITH CHECK` clause (controls what's writable). `USING` alone
     does not stop an INSERT or UPDATE from writing a row with the wrong
     `tenant_id` — it only hides the row afterward, which can produce
     confusing "my own data disappeared" bugs, not just leaks.

4. **`SET LOCAL app.current_tenant` must be set atomically per request,
   never split across a connection pool checkout.** `SET LOCAL` only
   holds for the current transaction. The correct pattern for every
   tenant-scoped request is:
   ```
   acquire client from pool
   BEGIN
   SET LOCAL app.current_tenant = '<tenant_id>'
   run query/queries
   COMMIT (or ROLLBACK on error)
   release client back to pool
   ```
   Do not acquire a client, run `SET LOCAL`, and then let the pool hand
   that client to a different request before you're done — that's how
   Tenant A's context leaks into Tenant B's query, or how a request
   silently runs with no tenant context set at all.

5. **Never write a query that could return rows across tenants even in
   theory.** Don't rely on "the app always filters correctly" — rely on
   RLS. If you're adding a raw SQL query, confirm the DB session has
   `app.current_tenant` set (via the pattern in rule 4) before it runs.

6. **Passwords are always hashed** (bcrypt or argon2) before storage.
   Never log a password, a JWT, or a raw token in plaintext, including in
   error messages or console output.

7. **Invite tokens are hashed before storage**, same reasoning as
   passwords. Compare the hash on redemption, not the raw token. A
   plaintext token in the `invites` table is a working signup link for
   anyone who can read that table.

8. **Roles are enforced server-side, not just hidden in the UI.** If the
   frontend hides a "delete project" button from an Employee, the backend
   must independently reject that request if it arrives anyway.

9. **When in doubt about isolation, write the test first.** A new
   endpoint isn't done until there's a test that authenticates as Tenant A
   and confirms Tenant B's resource returns 403/404, not 200 — and that
   test must run against the app connecting as `app_user`, not as the DB
   owner. A test run as the owner role will pass even if RLS is fully
   bypassed in production, because the owner ignores RLS by definition.

## Working style for this project

- The person building this is new to cloud/backend work. Prefer explicit,
  readable code over clever abstractions. Comment *why*, not just *what*,
  especially around anything tenant-related.
- Don't introduce new infrastructure (queues, caches, extra services)
  without checking ARCHITECTURE.md — v1 scope is deliberately minimal.
- Follow the phase order in TASKS.md. Don't jump ahead to file uploads or
  dashboard polish before the isolation test in PRD.md §6 passes.
- If you're about to make an architectural choice not already covered in
  DECISIONS.md (e.g. which ORM, which JWT library), make the call, but
  record it there with a one-line reason — don't leave undocumented
  decisions buried in code.

## Definition of "done" for any PR/change in this repo

- [ ] No `tenant_id` read from client-controlled input
- [ ] RLS policy exists for any new table, with both `USING` and
      `WITH CHECK`, and `FORCE ROW LEVEL SECURITY` is set
- [ ] The app's DB connection uses `app_user`, never the owner/migration
      role
- [ ] Passwords/tokens (including invite tokens) never logged, returned
      in API responses, or stored in plaintext
- [ ] Isolation test added or updated for any new tenant-scoped resource,
      and run against `app_user`, not the DB owner
