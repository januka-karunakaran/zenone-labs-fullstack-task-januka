# TaskFlow — Visual Design Specification

Status: proposed replacement for the initial functional design. Scope: presentation and UX, not a new product architecture. Audience: internship assessment reviewers and individual task owners.

## 1. Reference interpretation

- `workspace-reference.webp`: use the white left sidebar, blue selected navigation, compact header, light blue-gray work area, clean Kanban columns, task cards and restrained borders. Do not reproduce the reference's project/team/chat/timesheet features, fourth Review column, logos or marketing frame.
- `auth-reference.webp`: use a pale blue full-page background, centered white two-panel card, large illustration panel on the left and a clean form on the right. Create a separate matching illustration for registration. References are inspiration only; never ship the screenshots as UI assets or copy proprietary branding.

## 2. Brand and tokens

TaskFlow: Make progress. Every day. Use an original rounded-square check/task mark, matching favicon, and text wordmark. Use Plus Jakarta Sans for headings and Inter for UI if locally available or licensed and bundled; otherwise use the existing Geist/system font. No runtime dependency on remote fonts.

| Token | Value |
|---|---|
| primary | #2563EB |
| primary-hover | #1D4ED8 |
| primary-soft | #EFF6FF |
| auth-background | #CBD9F8 |
| workspace | #F4F7FC |
| surface | #FFFFFF |
| text | #172033 |
| muted | #64748B |
| border | #E2E8F0 |
| todo | #475569 on #F1F5F9 |
| progress | #1D4ED8 on #DBEAFE |
| completed | #15803D on #DCFCE7 |
| overdue/error | #B91C1C on #FEE2E2 |
| focus | #2563EB |

Implement semantic CSS variables in global styles and reuse them. 4px spacing base; 8/12/16/24/32px rhythm. Cards radius 12px; inputs/buttons 8–10px; auth container 20px. Subtle shadows only. Body 14–16px, labels 13–14px, page titles 28–32px, headings 18–20px. Minimum touch target 44px where practical. No heavy gradients, excessive glass effects, stock dashboard clutter or decorative charts with fake numbers. Verify contrast (WCAG AA target), including text on blue and tinted backgrounds.

## 3. Authentication pages

Desktop: full viewport pale blue background, white centered card max-width 1080px, two near-equal panels with 24–32px inset and 32–48px form padding. Left panel: matching soft blue background and original illustration, optional short brand tagline. Right panel: TaskFlow mark, heading, subtitle, labeled fields, primary full-width CTA and secondary account-switch action. Form width around 420px. Avoid fixed heights that clip registration errors. At <= 767px use a single column, smaller optional illustration above form or hide it if space constrained; keep all fields and navigation usable. No horizontal overflow at 320px.

Login `/login`: Welcome back; Sign in to manage your tasks. Email, password, accessible show/hide toggle, submit Sign in, link/button Create an account. Preserve actual validation, error messages, loading state and safe redirect behavior. No fake social login, remember-me or password reset link unless already supported.

Registration `/register`: Create your account; Start your productive journey. Name, email, password, confirmation only if consistent with existing validation (client-only confirmation must never be sent to API). Explain actual password rules. Create account CTA; Already have an account? Sign in. Use the same layout but a distinct onboarding illustration.

Illustration assets: `apps/web/public/illustrations/sign-in.webp` (professional seated with laptop, friendly clay-like 3D style, soft blue surroundings) and `sign-up.webp` (different professional standing by a checklist with blue accents, same rendering style). Original or appropriately licensed assets only. If image-generation capability is genuinely available, generate both separately. Otherwise implement two original matching SVG illustrations using local source, or use verified licensed assets with attribution and provenance in `ASSETS.md`; do not claim SVG is 3D rendered. Keep asset paths consistent with actual format. No external hotlinks or screenshot crops. Decorative images use empty alt; informative ones use meaningful alt. Optimize assets, use Next Image where appropriate with dimensions to prevent layout shift. Aim for <= 200 KB each, report actual sizes.

## 4. Application shell

Desktop sidebar 232–248px, white with subtle right border, TaskFlow brand, Workspace label, Overview, My Tasks, Board, and Admin only for authorized users. Settings only if functional. Active link blue tinted background, clear icon and text. Bottom account area with initials, safe user name and sign out. Header 64px with breadcrumb/title and contextual New Task button when useful. Main content max-width around 1440px, 24–32px padding. Tablet compact sidebar or drawer; mobile drawer or compact navigation with visible labels, keyboard focus and close controls. No nonfunctional search, notification, help or collaboration icons.

## 5. Dashboard `/dashboard`

Greeting/overview title and primary New Task action. Responsive summary cards show existing real total, To Do, In Progress, Completed, Overdue and completion percentage. Use compact icon tiles and clear numbers. Status distribution with horizontal bars or accessible donut; derive from existing stats, include textual values and handle zero tasks. Upcoming/recent tasks only if existing API can retrieve accurate bounded results; label accurately, never invent activity histories. Link to My Tasks and provide an empty-state create action. Keep page useful with one task or no tasks. Use real API data only.

## 6. Task list `/tasks`

Header with title, count if accurate, New Task. Compact toolbar with existing search, status, sort and order; clear filters action. Desktop table/list with task title, description preview, due date, status badge and actions. Mobile cards with same actions. Use existing status controls, edit and delete actions; action menus must be keyboard operable. Keep server pagination and accurate metadata. Search debounce where existing behavior permits. Distinguish no tasks from no matching results. Preserve query cache invalidation and ownership boundaries.

Create/edit dialog: max-width 520px, clear heading, title, description, status, date, field-level errors, Cancel and primary submit; prevent duplicate submission. Use accessible labels, focus trap, escape and restore focus. Delete confirmation names the task and requires explicit confirmation. No changes to required API fields or date semantics.

## 7. Board `/board`

Three columns only: To Do, In Progress, Completed. Light blue-gray canvas, white or softly tinted column panels with status dot, heading and real count (label loaded count if not total). Cards show title, description preview where available, due date and accessible status control. Subtle status accent. Empty column state. Existing status dropdown is mandatory; drag and drop optional only if robust, keyboard alternative preserved and API mutation errors rollback correctly. Preserve full task visibility via existing pagination/column loading; never silently truncate. Desktop columns around 280–340px; mobile can stack or scroll within labeled board container, not entire page. No assignees, priorities, attachments or collaboration badges unless actually implemented.

## 8. Other screens and feedback

Landing `/`: consistent brand, concise real product benefits, Sign in/Create account CTAs, no fake testimonials or company endorsement. Admin: same shell, real aggregate statistics and paginated authorized user directory only; do not expose private tasks. Settings if implemented: existing functionality only. Custom 404: recovery link. All pages: skeletons with reduced motion, useful empty/error/retry states, readable form errors, accessible toasts if supported. No fake navigation. Existing Next dev indicator is not a production UI issue.

## 9. Engineering constraints

Keep Next.js/NestJS/Prisma/Neon architecture, API proxy, cookie/CSRF flow, authorization, DTOs and database schema intact. Preserve query keys and invalidate user-specific caches on account changes. Reuse components: AppShell, Sidebar, Header, Button, StatusBadge, StatCard, TaskCard, TaskFormDialog, EmptyState, AuthLayout, etc., adapting actual repository structure. Avoid unnecessary package additions. Use semantic HTML and existing icon library or small local SVGs. No fake data in production. Fix genuine discovered functional bugs separately and test them. Respect reduced motion and screen reader navigation.

## 10. Acceptance and visual QA

Capture actual before/after screenshots at 1440x900 and 390x844; also verify 768px and 320px widths. Cover landing, sign in, sign up, dashboard, tasks, board, admin if authorized, create/edit dialog, empty/error/loading states. Confirm two distinct auth illustrations and no broken assets. Validate keyboard focus, labels, contrast, responsive behavior and no console/hydration errors. Test real login/register/logout, session restoration, task CRUD, search/filter/sort/pagination, board status changes, dashboard statistics, authorization and two-user isolation against isolated data. Run existing lint/typecheck/unit/integration/build and actual Playwright tests. Update tests for legitimate markup changes without weakening assertions. Record actual results and CI links. No production deployment or auto-merge in this design phase.


## Public Landing Page (`/`)
- **Navigation Header**: Sticky white header with `BrandMark` on the left, section links (`Features` -> `#features`, `How it works` -> `#how-it-works`) in the center, and `Sign in` (`/login`) + `Get started` (`/register`) on the right, with an accessible mobile menu toggle.
- **Hero Section**: Two-column layout with introductory label (`Your personal productivity space`), two-line headline (`Less chaos.` / `More progress.` in `#2563EB`), supporting copy, primary (`Get started free` -> `/register`) and secondary (`Sign in` -> `/login`) CTAs, and an illustrative static HTML/CSS workspace preview on a soft-blue surface.
- **Features Section**: Six-card responsive grid (3 columns desktop, 2 columns tablet, 1 column mobile) with Lucide icons covering Task Management, Kanban Workspace, Progress Dashboard, Smart Search and Filters, Due Date Tracking, and Private Workspace.
- **How It Works Section**: Compact three-step visual explanation (`Create your account`, `Add and organize your tasks`, `Track your progress`).
- **Final CTA & Footer**: Light-blue CTA banner (`Ready to make progress?` -> `/register`) and minimal footer with `BrandMark`, section/auth links, GitHub repository link, and copyright notice.
