# 33 — Figma-to-Production Frontend Migration Plan

> **Project**: ApnaStack — Unified CRM + Social Marketing + WhatsApp Platform  
> **Version**: 1.0 | **Date**: 2026-02-24 | **Author**: Engineering  
> **Status**: Pre-execution — awaiting confirmation  
> **Prerequisite**: [06_Frontend_Architecture](./06_Frontend_Architecture.md), [30_Component_Inventory](./30_Component_Inventory.md), [31_Refactoring_Plan](./31_Refactoring_Plan.md)

---

## 1. Context & Problem Statement

The current `Frontend/` codebase was **exported from Figma** (via Figma-to-code plugin) as a visual prototype. It was built to validate UI/UX design — not as a production application. While it contains **204 `.tsx` files** (~40,990 lines of code) covering virtually every planned module, it has fundamental structural issues that must be resolved before it can serve as the real project frontend inside the Turborepo monorepo.

### 1.1 Origin

```
Figma Design  →  Figma-to-Code Export  →  Frontend/ folder
(130 screens)    (Vite + React SPA)       (204 .tsx, ~41K lines)
```

- **Figma project**: `figma.com/design/Dynw9EZ6wUDrpJfBSvknTf/ApnaStack-UI-UX-Design`
- **Package name**: `@figma/my-make-file` (Figma export default — needs renaming)
- **Build tool**: Vite 6.3.5 + React 18.3.1 + Tailwind CSS 4.1.12
- **Dependencies not installed**: No `node_modules/`, no lockfile, never built

### 1.2 What Works

- ✅ 204 components across 25 feature modules — comprehensive UI coverage
- ✅ Design system tokens (CSS custom properties for colors, spacing, typography)
- ✅ Dark mode support via `.dark` class toggle
- ✅ Sidebar navigation with submenus (Automations, Flows)
- ✅ Theme system (theme.css with 80+ CSS variables)
- ✅ Automations module — 7/7 sprints worth of UI complete
- ✅ Responsive layout structure

### 1.3 What Does NOT Work (The 12 Issues)

The rest of this document catalogs every issue, organized by severity, with the exact fix required.

---

## 2. Critical Issues (Must Fix — App Won't Function Without These)

### ISSUE #1: No Routing — One Mega-Component Switch Statement

**Severity**: 🔴 Critical  
**File**: `src/app/App.tsx` (360 lines)

**Problem**: The entire app is a single `App()` function with `useState('activeNav')` controlling which view renders via a massive `if/else if/else if...` chain (~40 branches). `react-router 7.13.0` is installed but **never used**.

```tsx
// CURRENT (broken) — from App.tsx
const [activeNav, setActiveNav] = useState('dashboard');
// ...
{activeNav === 'dashboard' ? (
  <DashboardView />
) : activeNav === 'contacts' ? (
  <ContactsView />
) : activeNav === 'contact-detail' ? (
  <ContactDetailView />
) : ...  // 40+ branches
```

**Impact**:
- No URL-based navigation (no deep linking, no bookmarks)
- Browser back/forward buttons don't work
- All 204 components loaded at once (zero code splitting)
- No auth guards — anyone can see any page
- Can't share URLs to specific pages

**Fix**: Replace `useState` navigation with React Router v7:
- Create route definitions with `createBrowserRouter()`
- Map each `activeNav` case to a route path
- Add `<Outlet />` layout pattern for sidebar/header
- Add `React.lazy()` for code splitting per route
- Add auth guard wrapper (`<ProtectedRoute />`)

**Estimated effort**: 2-3 days

---

### ISSUE #2: Zero API Integration — All Data Hardcoded

**Severity**: 🔴 Critical  
**Files**: All 204 component files

**Problem**: There are exactly **0 `fetch()` calls, 0 axios imports, 0 TanStack Query hooks, 0 API client references** anywhere in the codebase. Every component renders hardcoded/inline data.

**Evidence** (searched entire `src/`):
| Pattern | Matches |
|:--|:--:|
| `fetch(` | 0 |
| `axios` | 0 |
| `useQuery` | 0 |
| `useMutation` | 0 |
| `baseURL` | 0 |

**Mock data files** (only 3 exist — rest is inline hardcoded):
- `src/app/data/mockAutomations.ts`
- `src/app/data/mockExecutionLogs.ts`
- `src/app/data/mockTemplates.ts`

**Fix**: This is not a pre-migration fix — it's addressed per-sprint as the backend is built. But the migration should:
1. Create `src/lib/api-client.ts` (Axios instance with interceptors)
2. Create `src/lib/query-client.ts` (TanStack Query provider)
3. Extract hardcoded data into `mock/` folder with a consistent pattern
4. Create a `useMock` flag so components can toggle between mock & real data

**Estimated effort**: 1 day (scaffolding only — actual wiring is per-sprint)

---

### ISSUE #3: No Authentication Logic

**Severity**: 🔴 Critical  
**Files**: `src/app/components/auth/LoginPage.tsx`, `RegisterPage.tsx`, `VerifyEmailPage.tsx`, `OrganizationSetupPage.tsx`

**Problem**: Auth pages exist with beautiful UI but:
- No JWT token handling
- No login/register form submission
- No auth state management (no auth store/context)
- No protected route wrapper
- "Auth Pages" is shown as a sidebar demo item (`auth-demo`), not as real auth flow

**Fix**:
1. Create `src/stores/auth-store.ts` (Zustand) with `user`, `token`, `isAuthenticated`
2. Create `<ProtectedRoute />` wrapper that redirects to `/login`
3. Wire login form to POST `/api/auth/login` (when backend exists)
4. For now, create a mock auth flow (localStorage token)

**Estimated effort**: 1-2 days

---

## 3. High-Priority Issues (Must Fix — Required for Production Quality)

### ISSUE #4: Version Drift — VERSIONS.md Out of Sync

**Severity**: 🟠 High  
**Files**: `Implementation/VERSIONS.md` vs `Frontend/package.json`

| Package | VERSIONS.md (planned) | Frontend (actual) | Mismatch |
|:--|:--|:--|:--:|
| React | `19.0.x` | `18.3.1` | ⚠️ Major |
| Tailwind CSS | `3.4.17` | `4.1.12` | ⚠️ Major version |
| Vite | `6.0.x` | `6.3.5` | Minor |
| Flow library | `reactflow 11.11.4` | `@xyflow/react ^12.10.0` | ⚠️ Different package |
| Lucide React | `0.468.0` | `0.487.0` | Minor |
| React Router | Not listed | `7.13.0` | Missing from doc |
| `@mui/material` | Not listed | `7.3.5` | Unexpected addition |
| `motion` | Not listed | `12.23.24` | Was `framer-motion` in docs |

**Fix**: Update VERSIONS.md to match actual frontend. Decision required on React 18 vs 19.

**Estimated effort**: 1 hour

---

### ISSUE #5: Dual UI Library — Both MUI and shadcn/Radix

**Severity**: 🟠 High  
**File**: `package.json`

**Problem**: The frontend imports both:
- `@mui/material 7.3.5` + `@mui/icons-material 7.3.5` + `@emotion/react` + `@emotion/styled` (~300KB+)
- Full Radix UI suite (20+ `@radix-ui/*` packages) + shadcn patterns

This is a Figma export artifact — the plugin used MUI for some components and Radix for others. Having both means:
- Duplicate styling systems (Emotion CSS-in-JS + Tailwind utility classes)
- Inconsistent component API patterns
- ~300KB extra bundle for MUI alone

**Fix**: Audit which components use MUI vs Radix. Migrate MUI usages to shadcn/Radix equivalents. Remove MUI.

**Estimated effort**: 2-3 days

---

### ISSUE #6: Package Name and Structure

**Severity**: 🟠 High  
**File**: `package.json`

**Problem**:
```json
{
  "name": "@figma/my-make-file",   // ← Figma export default name
  "version": "0.0.1",
  "scripts": {
    "build": "vite build",
    "dev": "vite"                   // ← No lint, test, type-check scripts
  }
}
```

**Fix**:
1. Rename to `@apnastack/web`
2. Add scripts: `lint`, `type-check`, `test`, `preview`
3. Add `engines` field for Node version
4. Move to monorepo as `apps/web/`

**Estimated effort**: 30 minutes

---

### ISSUE #7: Flat Component Architecture

**Severity**: 🟠 High  
**Files**: `src/app/components/` (31 top-level view files + 25 subfolders)

**Problem**: Doc 06 specifies a structured folder layout:
```
components/
  ui/          ← shadcn base
  layout/      ← sidebar, topbar, shell
  contacts/    ← feature: contacts
  deals/       ← feature: deals
  shared/      ← data-table, empty-state, etc.
```

Actual structure is a mix of:
- Root-level "View" files (`DashboardView.tsx`, `ContactsView.tsx`) — 31 files
- Subfolder modules (`automations/`, `chatbot/`, `inbox/`) — 25 folders
- No `layout/` folder (sidebar is at component root)
- No `shared/` folder (reusable components mixed in)

**Fix**: Restructure as part of monorepo migration. Move files to match Doc 06 structure.

**Estimated effort**: 1-2 days

---

## 4. Medium-Priority Issues (Fix During Sprint 01)

### ISSUE #8: No State Management Library

**Severity**: 🟡 Medium  
**Files**: All components

**Problem**: Doc 06 specifies Zustand for client state. Currently:
- All state is local `useState()` in individual components
- No global stores (auth, UI, notifications, inbox)
- No shared state between sibling components

**Fix**: Create Zustand stores per Doc 06 §6:
- `stores/auth-store.ts`
- `stores/ui-store.ts` (sidebar, theme, command palette)
- `stores/notification-store.ts`
- `stores/inbox-store.ts`

**Estimated effort**: 1 day

---

### ISSUE #9: No Data Fetching Layer

**Severity**: 🟡 Medium  

**Problem**: Doc 06 specifies TanStack Query v5 for server state. Currently:
- No `QueryClientProvider`
- No query/mutation hooks
- No caching, refetching, or optimistic updates

**Fix**: 
1. Install `@tanstack/react-query` + devtools
2. Create `src/lib/query-client.ts`
3. Wrap app in `<QueryClientProvider>`
4. Create hook patterns (`hooks/queries/`, `hooks/mutations/`)

**Estimated effort**: 2 hours (scaffolding)

---

### ISSUE #10: No Error Boundary or Loading States

**Severity**: 🟡 Medium  

**Problem**: No `ErrorBoundary` component, no `Suspense` boundaries, no loading skeletons wired to data fetching. Figma export renders everything instantly with hardcoded data.

**Fix**: Add React error boundary at route level + Suspense for lazy-loaded routes.

**Estimated effort**: 2 hours

---

### ISSUE #11: No TypeScript Strictness

**Severity**: 🟡 Medium  
**Files**: `tsconfig.json` (Figma default)

**Problem**: 
- 25 instances of `: any` type usage
- 4 `TODO/FIXME` markers
- No strict mode enforcement from tsconfig
- No ESLint or Prettier configured

**Fix**: Configure strict TypeScript + ESLint + Prettier per Doc 06 / Code Style Guide.

**Estimated effort**: 2 hours

---

### ISSUE #12: Missing Dev Infrastructure

**Severity**: 🟡 Medium  

**Problem**: No lockfile, no `.env.example`, no `.gitignore` (frontend-specific), no test setup.

**Fix**: Part of Sprint 01 monorepo initialization.

**Estimated effort**: 1 hour

---

## 5. Migration Execution Plan

### Phase 0A: Pre-Migration Fixes (3-5 days)

These MUST happen before the frontend can be placed into the monorepo.

| Day | Task | Issues Fixed | Deliverable |
|:--|:--|:--:|:--|
| **Day 1** | Wire React Router v7 | #1 | URL-based routing, code splitting, auth layout |
| **Day 2** | Remove MUI → consolidate on shadcn/Radix | #5 | Single UI library, ~300KB bundle reduction |
| **Day 3** | Restructure folders to match Doc 06 | #7 | Clean `components/`, `hooks/`, `stores/`, `lib/` structure |
| **Day 4** | Add auth store + protected routes + mock auth | #3, #8 | Auth flow works (with mock) |
| **Day 5** | Scaffold API client + TanStack Query + error boundaries | #2, #9, #10 | Data layer ready for backend integration |

### Phase 0B: Monorepo Integration (1 day — Sprint 01, Day 7-8)

| Task | Issues Fixed | Deliverable |
|:--|:--:|:--|
| Rename package to `@apnastack/web` | #6 | Proper package identity |
| Move to `apps/web/` in Turborepo | #6, #12 | Monorepo member |
| Update VERSIONS.md | #4 | Docs match reality |
| Add ESLint + Prettier + strict TS | #11 | Code quality baseline |
| Create `.env.example` | #12 | Environment documentation |
| First `pnpm install` + `pnpm build` verification | — | **It compiles!** |

---

## 6. What We Keep vs What We Rewrite

### ✅ KEEP (high-value Figma output)

| Asset | Lines | Why keep |
|:--|:--:|:--|
| 46 `ui/` base components | ~3,200 | shadcn/Radix primitives — production-quality |
| Theme system (`theme.css`) | 350 | 80+ CSS variables, dark mode, design tokens |
| Automations module (21 files) | ~6,000 | 7 sprints of implementation, fully featured |
| Chatbot flow builder (14 files) | ~4,000 | @xyflow/react canvas + node types |
| Inbox views (9 files) | ~2,500 | Chat bubbles, conversation list, message input |
| WA Pay views (7 files) | ~2,000 | Payment flows, UPI integration UI |
| Analytics views (7 files) | ~2,000 | Charts, metrics, dashboards |
| All other view components | ~15,000 | UI patterns, layout structure, design language |

### ✍️ REWRITE (structural changes needed)

| File | Lines | What changes |
|:--|:--:|:--|
| `App.tsx` | 360 | Replace entirely with Router + Layout + Outlet |
| `SidebarWithSubmenu.tsx` | 282 | Refactor to use React Router `<NavLink>` |
| `Header.tsx` | ~120 | Wire to auth store, notifications store |
| `main.tsx` | 7 | Add providers (QueryClient, Router, Auth) |
| `package.json` | 90 | Rename, add scripts, fix versions |

### 🗑️ REMOVE

| Item | Why |
|:--|:--|
| `@mui/material`, `@mui/icons-material`, `@emotion/*` | Replaced by shadcn/Radix |
| `next-themes` | We use manual `.dark` class toggle (Vite SPA, not Next.js) |
| `react-dnd` + `react-dnd-html5-backend` | Replaced by `@dnd-kit` per Doc 06 |
| `react-popper` + `@popperjs/core` | Redundant — Radix handles positioning |

---

## 7. Dependency Audit Summary

### Current `package.json` — 55 dependencies total

| Category | Count | Status |
|:--|:--:|:--|
| Radix UI primitives | 20 | ✅ Keep |
| Core (React, Vite, Tailwind, Router) | 5 | ✅ Keep (update versions) |
| Charts/UI utilities | 8 | ✅ Keep |
| MUI + Emotion (to remove) | 4 | 🗑️ Remove |
| Redundant (popper, next-themes, react-dnd) | 5 | 🗑️ Remove |
| Flow builder (@xyflow/react) | 1 | ✅ Keep |
| Form handling (react-hook-form) | 1 | ✅ Keep |
| **To ADD** | — | — |
| `@tanstack/react-query` | — | Add (server state) |
| `zustand` | — | Add (client state) |
| `zod` | — | Add (validation) |
| `axios` | — | Add (API client) |
| `socket.io-client` | — | Add (real-time, Sprint 09) |

**Net result**: Remove 9 packages, add 4 = cleaner, smaller bundle.

---

## 8. Risk Assessment

| Risk | Probability | Impact | Mitigation |
|:--|:--:|:--:|:--|
| Breaking component styling during MUI removal | Medium | High | Do one component at a time, visual regression check |
| React Router migration breaks navigation flow | Low | High | Map every `activeNav` case to a route before starting |
| Losing Figma-generated responsive behavior | Low | Medium | Test on mobile viewport after each migration step |
| Tailwind 4 vs 3 compatibility issues in monorepo | Medium | Medium | Keep Tailwind 4 — it's already working; update VERSIONS.md |

---

## 9. Success Criteria

The migration is complete when:

- [ ] App uses React Router v7 with URL-based navigation
- [ ] Browser back/forward buttons work
- [ ] Each route is lazy-loaded (code splitting verified)
- [ ] Auth flow works (login → dashboard, logout → login)
- [ ] Single UI library (shadcn/Radix only, MUI removed)
- [ ] Package renamed to `@apnastack/web`
- [ ] Folder structure matches Doc 06
- [ ] `pnpm dev` starts without errors
- [ ] `pnpm build` produces < 500KB initial bundle (gzipped)
- [ ] All 30+ views accessible and visually identical to pre-migration

---

## Changelog

| Version | Date | Changes |
|:--|:--|:--|
| v1.0 | 2026-02-24 | Initial document — 12 issues identified, 5-6 day migration plan |
