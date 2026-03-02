# Sprint 34: Settings & Polish

> **Phase**: 9 — Automations | **Duration**: 3–4 days  
> **Goal**: Global automation settings, RBAC permissions, audit logs, onboarding tour, performance optimization, and UX polish  
> **Status**: `NOT_STARTED`  
> **Depends On**: Sprint 33 (Analytics & Monitoring)  
> **Source**: [AUTOMATIONS_IMPLEMENTATION_PLAN.md](../../Frontend/docs/AUTOMATIONS_IMPLEMENTATION_PLAN.md) — Sprint 6

---

## Sprint Checklist

### Day 1–2: Settings & Permissions

- [ ] **T1.1** Create `AutomationsSettingsView.tsx` — tabbed settings page
  - Tabs: General | Permissions | Notifications | Audit Log
- [ ] **T1.2** Create `GlobalSettings.tsx` — General tab
  - Execution hours: start/end time (e.g., 9 AM – 6 PM IST)
  - Business days: checkboxes for Mon–Sun
  - Max executions per day: number input (default: 1000)
  - Default retry config: max retries (3), backoff (1000ms)
  - Error notification threshold: % (e.g., alert if success rate < 90%)
  - Enable/disable all automations master toggle
- [ ] **T1.3** Create `TeamPermissions.tsx` — Permissions tab
  - Role-based access table:
    | Permission | Viewer | Member | Admin | Owner |
    |-----------|--------|--------|-------|-------|
    | View workflows | ✅ | ✅ | ✅ | ✅ |
    | Create workflow | ❌ | ✅ | ✅ | ✅ |
    | Edit workflow | ❌ | Own | ✅ | ✅ |
    | Activate/deactivate | ❌ | ❌ | ✅ | ✅ |
    | Delete workflow | ❌ | ❌ | ✅ | ✅ |
    | Manage settings | ❌ | ❌ | ✅ | ✅ |
  - Toggle switches for each permission per role
  - "Save Changes" button
- [ ] **T1.4** Create `NotificationPreferences.tsx` — Notifications tab
  - Per-user notification toggles:
    - Workflow failure alerts (email + in-app)
    - Daily execution summary (email)
    - Weekly performance report (email)
    - Workflow activated/deactivated (in-app)
  - Channel toggles: Email | In-App | WhatsApp

### Day 2–3: Audit Logs & Onboarding

- [ ] **T2.1** Create `AuditLogs.tsx` — Audit Log tab
  - Columns: Date/Time | User | Action | Workflow | Details
  - Actions: Created, Modified, Activated, Deactivated, Deleted, Settings Changed
  - Filters: User, Action, Date Range
  - "Export CSV" button
- [ ] **T2.2** Create `OnboardingTour.tsx` — first-time user experience
  - Uses react-joyride or custom tour component
  - Steps:
    1. "Welcome to Automations!" — overview
    2. "Dashboard" — highlight stats cards
    3. "Create Workflow" — highlight CTA button
    4. "Browse Templates" — navigate to templates tab
    5. "Workflow Builder" — show builder preview
  - Show on first visit to /automations
  - "Don't show again" dismissible
  - Replayable from Help menu
- [ ] **T2.3** Create `HelpPanel.tsx` — slide-over help panel
  - Triggered by "?" button (top-right)
  - Links: Getting Started Guide, Documentation, Video Tutorials, Best Practices, FAQs
  - "Take the Tour Again" link
  - "Contact Support" link

### Day 3–4: Polish & Optimization

- [ ] **T3.1** Create `EmptyStates.tsx` — contextual empty states for all views
  - No workflows: robot icon + "No workflows yet" + [Create Workflow] [Browse Templates]
  - No template matches: search icon + "No templates found" + [Clear Filters]
  - No executions: chart icon + "No executions yet" + "Activate a workflow to see logs"
- [ ] **T3.2** Create `LoadingStates.tsx` — skeleton screens
  - Dashboard stats cards shimmer
  - Workflow grid card skeletons
  - Template grid card skeletons
  - Analytics chart placeholder shapes
  - Execution logs table row skeletons
- [ ] **T3.3** Create `AutomationErrorBoundary.tsx` — error handling
  - Catches rendering errors in automations module
  - Shows: "Something went wrong" + error details + [Try Again] [Report Issue] [Go Back]
- [ ] **T3.4** Performance optimizations across all views
  - Lazy load routes: `React.lazy()` for all automation views
  - Virtualize long lists: `react-window` for 100+ workflows
  - Memoize components: `React.memo()` for cards, list items
  - Debounce search: 300ms
  - Cache API responses: TanStack Query (`staleTime`, `gcTime` tuning)
  - Code splitting: separate bundle for builder
- [ ] **T3.5** Create `useAutomationShortcuts.ts` — global keyboard shortcuts
  - Cmd/Ctrl+K: Quick search workflows
  - Cmd/Ctrl+N: Create new workflow
  - Cmd/Ctrl+S: Save (in builder)
  - Cmd/Ctrl+/: Toggle help panel
  - Cmd/Ctrl+Z/Y: Undo/redo (builder)
  - Delete: Delete selected node
  - Esc: Close modal/panel
- [ ] **T3.6** Mobile responsiveness pass
  - Stack stats cards vertically on mobile
  - Convert tables to cards on mobile
  - Touch-friendly buttons (min 44px)
  - Simplified builder for mobile (read-only mode)
  - Bottom sheet modals on mobile
- [ ] **T3.7** Dark mode support for all automation components
  - Verify all components use design tokens (not hardcoded colors)
  - Test with theme toggle
- [ ] **T3.8** Accessibility pass (WCAG AA)
  - Keyboard navigation for all interactive elements
  - ARIA labels on buttons, toggles, charts
  - Focus indicators, screen reader support

---

## New Files (9)

| File | Purpose |
|------|---------|
| `src/app/views/automations/AutomationsSettingsView.tsx` | Settings page |
| `src/app/components/automations/settings/GlobalSettings.tsx` | General config |
| `src/app/components/automations/settings/TeamPermissions.tsx` | RBAC |
| `src/app/components/automations/settings/NotificationPreferences.tsx` | Notifications |
| `src/app/components/automations/settings/AuditLogs.tsx` | Change history |
| `src/app/components/automations/OnboardingTour.tsx` | First-time tour |
| `src/app/components/automations/HelpPanel.tsx` | Help sidebar |
| `src/app/components/automations/EmptyStates.tsx` | Empty states |
| `src/app/hooks/useAutomationShortcuts.ts` | Keyboard shortcuts |

## Modified Files

All existing automation components — performance, mobile, dark mode, accessibility enhancements.

---

## ✅ Sprint 34 Deliverables

1. ✅ Global automation settings (execution hours, limits, retry config)
2. ✅ Role-based permissions for workflow operations
3. ✅ Notification preferences per user
4. ✅ Audit log of all automation changes
5. ✅ Onboarding tour for first-time users
6. ✅ Help panel with documentation links
7. ✅ Empty states, loading skeletons, error boundaries
8. ✅ Performance optimized (lazy loading, virtualization)
9. ✅ Keyboard shortcuts
10. ✅ Mobile responsive
11. ✅ Dark mode support
12. ✅ WCAG AA accessible

---

**Estimated LOC**: ~1,200  
**Risk**: Low–Medium — primarily polish and configuration
