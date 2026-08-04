# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary users are small-company teams using a shared project management workspace:

- Admins invite team members, manage projects and tasks, and view the dashboard.
- Managers create and edit projects and tasks, assign work, and track progress.
- Employees view assigned tasks and update task status/progress.

## Product Purpose

The product is a cloud-based multi-tenant project management app for small companies. One application and one shared database serve many companies, while each company's data remains completely invisible and inaccessible to every other company.

Success means the app supports the minimum useful workflow: a company signs up, the first admin invites users, users create projects and tasks, and all project/task/team data remains scoped to the user's tenant.

## Positioning

The product's meaningfully different mechanism is provable tenant isolation at the database level using Postgres Row-Level Security, not only application-level filtering. The verified JWT is the only source of tenant context, and Postgres policies enforce isolation even when application queries are imperfect.

## Operating Context

The app is being built as a learning-focused cloud/backend project. The priority is proving real tenant isolation before broad feature depth or visual polish.

Core operating flow:

- Company signup creates a tenant and first admin user.
- Users authenticate with email/password and receive a JWT containing `user_id`, `tenant_id`, and `role`.
- Admins invite additional users with token-based invite links.
- Users manage projects and tasks within their own tenant only.
- Admins/managers/employees see permissions based on server-enforced roles.
- The dashboard gives a minimal operational summary of projects, tasks, and team size.

Local development uses Docker Compose with Postgres, backend, and frontend services. Deployment target is Cloud Run for frontend/backend and a Postgres database provider still to be finalized.

## Capabilities and Constraints

Confirmed capabilities:

- Tenant onboarding
- Login
- JWT-based auth
- Project CRUD
- Task CRUD
- Invite generation and redemption flow
- Role-aware behavior for Admin, Manager, and Employee
- Minimal dashboard with project counts, task counts/status, and team size

Confirmed constraints:

- Never accept `tenant_id` from client input.
- `tenant_id` comes only from the verified JWT.
- Every tenant-scoped table must have a direct `tenant_id` column.
- Every tenant-scoped table must have RLS policies with both `USING` and `WITH CHECK`.
- Every tenant-scoped table must use `FORCE ROW LEVEL SECURITY`.
- The app connects to Postgres as `app_user`, not the owner/migration role.
- Tenant-scoped requests must set `app.current_tenant` atomically inside a single transaction.
- Passwords and invite tokens must be hashed before storage.
- Secrets, JWTs, raw tokens, passwords, and token hashes must not be logged or returned.
- Server-side role enforcement is required; UI hiding is not enough.

Explicitly secondary or deferred:

- File upload/download
- Activity timeline
- Billing/subscriptions
- Real email delivery for invites
- Horizontal scaling or performance tuning
- Mobile app

Open decisions:

- Remote Postgres provider: Cloud SQL vs. Supabase/Neon.
- Whether deployment requirements must be fully GCP-native.

## Brand Commitments

The visual/design authority is `DESIGN.md`. Future UI work should preserve its direction unless the user explicitly changes it:

- Minimal monochrome SaaS dashboard
- Black vertical sidebar
- Soft off-white canvas
- White rounded cards
- Lime-green accent
- Calm premium B2B product feel
- Subtle continuously moving 3D background element
- Practical dashboard/table/form layouts over marketing-page composition

## Evidence on Hand

Product and implementation context:

- `PRD.md`
- `ARCHITECTURE.md`
- `DECISIONS.md`
- `TASKS.md`
- `task.md`
- `implementation_plan.md`
- `DESIGN.md`
- `docker-compose.yml`
- `db/init/01_schema.sql`
- `backend/`
- `frontend/`

Existing implementation evidence:

- Backend Express API with auth, project, task, and invite routes.
- Shared DB helper for tenant-scoped transactions.
- Postgres schema with RLS policies and `app_user`.
- Isolation integration test in `backend/testIsolation.js`.
- Frontend currently appears to be early Vite/React starter UI, so future UI work should follow `DESIGN.md` rather than the starter visuals.

No real customer testimonials, production traffic claims, pricing proof, or external case studies are currently available. Future work must not fabricate them.

## Product Principles

- Isolation is the product: tenant security takes priority over feature breadth.
- Prove safety in the database, not only through careful application filters.
- Keep workflows explicit and readable for a learner-friendly codebase.
- Build the smallest useful SaaS experience before adding v2 features.
- Make the interface feel trustworthy, calm, and operationally clear.

## Accessibility & Inclusion

The web UI should be usable with keyboard navigation, visible focus states, labeled form fields, readable contrast, and reduced-motion support. The moving 3D background must not interfere with readability or users who prefer reduced motion.
