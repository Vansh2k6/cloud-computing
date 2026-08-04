# Design Document - Multi-Tenant SaaS Project Management App

## Project Concept

A cloud-based multi-tenant project management system for small companies. One app serves many companies, but each company's data is completely isolated from every other company using secure backend architecture and Postgres Row-Level Security.

## Core Product Feel

Professional, trustworthy, calm, secure, modern SaaS. It should feel like a serious internal operations tool rather than a flashy landing page. Think clean dashboard, clear hierarchy, quiet confidence, fast scanning, and strong data-security cues.

## Reference Visual Style

Use a bright minimal SaaS dashboard style with:

- High-contrast black vertical sidebar
- Soft white or very-light-gray canvas
- Rounded white cards
- Subtle shadows
- Clean typography
- Lime-green accent for charts, status, progress, and positive indicators

## Preferred Color Direction

- Background: near-white or warm soft gray, around `#F7F6F3`, `#FAFAF8`, or `#FBFBFA`
- Main surfaces: white or warm white, around `#FFFFFF` or `#FCFCFA`
- Sidebar: deep black or charcoal, around `#111111` or `#181818`
- Primary accent: fresh lime green, around `#7EDB3A` or `#80E142`
- Accent tint: very pale lime, around `#EEFBE7`
- Primary text: charcoal, around `#151515` or `#2F3437`
- Secondary text: soft gray, around `#777777` or `#8A8A8A`
- Borders: very light gray, around `#E8E8E5`
- Warning: soft amber
- Error: clean red
- Info: muted blue only when needed

## Palette Personality

Minimal monochrome base with one energetic green accent. The UI should feel crisp, modern, secure, and slightly premium. Use lime sparingly so it feels intentional, not loud. Avoid blue-heavy enterprise SaaS styling and avoid purple gradients.

## 3D Background Direction

Add a subtle continuously moving 3D element in the background. It should feel premium, abstract, and calm, not game-like.

Preferred 3D concepts:

- A soft abstract security or cloud object
- A floating wireframe orb
- A layered translucent grid
- Slow-moving tenant nodes
- An abstract folded surface
- A secure network field
- An abstract cloud infrastructure model

3D style rules:

- Move constantly but slowly, using gentle rotation, drifting particles, or quiet wave motion.
- Use black, white, translucent gray, and faint lime highlights.
- Sit behind dashboard content and never reduce readability.
- Be visible enough to give the product identity, but subtle enough that the app still feels like a serious productivity tool.
- Avoid glossy sci-fi chrome, intense neon, fast movement, purple/blue gradients, and distracting particle storms.

Motion behavior:

- Continuous slow movement in the background.
- Very low contrast and low opacity.
- Respect reduced-motion preferences.
- No layout shifting.
- The 3D element should feel ambient, like a living system behind the product.

## Target Users

- Admins: invite team members, manage projects and tasks, view dashboard.
- Managers: create and edit projects and tasks, assign work.
- Employees: view assigned tasks and update task progress.

## Primary Design Goals

- Make tenant separation and trust feel implicit through the UI.
- Keep workflows simple for a beginner-friendly SaaS product.
- Use a polished but practical dashboard layout.
- Prioritize readability, forms, tables, filters, and status visibility.
- Add visual personality through the subtle moving 3D background.
- Avoid playful or overly decorative visuals.

## Suggested Visual Direction

A secure B2B SaaS interface with a refined cloud/productivity feel. Use a restrained black-and-white dashboard foundation with lime-green highlights. The interface should feel similar to modern finance/productivity dashboards: spacious, sharp, calm, and useful.

## Layout Direction

- Persistent black vertical sidebar with icon-only navigation.
- Top bar with workspace/company name, search, notifications, and user avatar.
- Main content on a soft off-white background.
- White cards with large rounded corners, subtle borders, and very soft shadows.
- Dashboard metrics should be large, clean, and easy to scan.
- Use lime accents sparingly for active states, charts, progress, success, and selected navigation.
- Keep charts minimal, with thin lines and restrained labels.
- Prefer tables and structured lists over decorative card grids.
- Background 3D should be fixed, ambient, and partially hidden behind page content.

## Typography Direction

Use a modern geometric sans-serif with a premium software feel. Good options:

- Geist Sans
- Satoshi
- Switzer
- Manrope
- Plus Jakarta Sans

Headings should be bold and confident. Body text should be calm, readable, and high contrast.

## Pages

### 1. Signup / Company Registration

Purpose: Create a new company tenant and first admin user.

Content:

- Company name
- Admin name
- Email
- Password
- Primary action: Create workspace

Design notes:

Make it feel like starting a secure company workspace, not just a generic signup form. A subtle 3D trust/cloud object can sit in the background.

### 2. Login

Purpose: Existing users sign in.

Content:

- Email
- Password
- Login button
- Link to signup

Design notes:

Simple, focused, secure. Could include a small trust/security message and quiet ambient background motion.

### 3. Main Dashboard

Purpose: First screen after login.

Content:

- Project count
- Pending tasks
- Completed tasks
- Team member count
- Recent/important project list
- Task status summary

Design notes:

This is the main app home. Use compact metric cards, clean charts or status bars, and a practical layout inspired by the reference image.

### 4. Projects List

Purpose: View and manage tenant-scoped projects.

Content:

- Search/filter
- Project table or list
- Project name
- Description
- Deadline
- Status: active, completed, archived
- Actions: create, edit, delete

### 5. Create / Edit Project

Purpose: Add or update project details.

Content:

- Project name
- Description
- Deadline
- Status
- Save/cancel actions

### 6. Project Detail

Purpose: Show one project and its tasks.

Content:

- Project title
- Description
- Deadline
- Status
- Tasks linked to this project
- Add task button

### 7. Tasks List

Purpose: View work items across the tenant.

Content:

- Search/filter by project, assignee, priority, status
- Task name
- Project
- Assigned user
- Priority
- Deadline
- Status/progress

### 8. Create / Edit Task

Purpose: Add or update a task.

Content:

- Task name
- Project selector
- Assignee selector
- Priority
- Deadline
- Status

### 9. Invites / Team Management

Purpose: Admin invites users to the tenant.

Content:

- Team member list
- Name/email/role
- Invite user form
- Role selector: Admin, Manager, Employee
- Generated invite link state

### 10. Accept Invite

Purpose: Invited user joins a company workspace.

Content:

- Invite confirmation
- Name
- Password setup
- Join workspace button

### 11. Minimal Settings / Account

Purpose: User/account basics.

Content:

- User name
- Email
- Role
- Company/workspace name
- Logout

## Key UI Components

- Black vertical sidebar navigation
- Icon-only nav buttons
- Top bar with workspace/company name and user menu
- Search button/input
- Notification dropdown
- Metric cards
- Tables/lists
- Status chips
- Priority labels
- Search inputs
- Filter dropdowns
- Role badges
- Empty states
- Confirmation dialogs for delete actions
- Form validation states
- Ambient 3D background layer

## Navigation Structure

- Dashboard
- Projects
- Tasks
- Team / Invites
- Settings

## Security/Product Cues

- Workspace/company identity visible in the top bar.
- User role visible in account/team areas.
- No visible tenant ID fields anywhere.
- Clear permission states for Admin, Manager, and Employee.
- Empty/error states should feel calm and controlled.
- 3D background can suggest isolated secure nodes or protected cloud infrastructure.

## Avoid

- Marketing landing page
- Oversized hero sections
- Decorative gradient blobs
- Cartoon visuals
- Overly colorful playful UI
- Blue/purple startup gradients
- Fast or distracting 3D animation
- Heavy glassmorphism
- Anything that asks the user to choose or enter a tenant ID
- Dense enterprise clutter

## Overall Desired Result

A clean, credible, cloud SaaS dashboard template for a secure multi-tenant project management app, using a monochrome black/white foundation with lime-green accents, strong typography, practical layouts, polished cards, clean forms, readable tables, and a subtle continuously moving 3D background that gives the product a premium modern identity without distracting from the work.
