# Sprint 05: Activities, Calendar & Timeline

> **Phase**: 1 — CRM MVP | **Duration**: 2 weeks (Days 57–70)  
> **Goal**: Task/Call/Meeting CRUD, calendar view, reminders, unified activity timeline across all entities  
> **Status**: `NOT_STARTED`  
> **Prerequisites**: Sprint 04 completed (deals, pipelines working)  
> **Key Extraction Sources**: Krayin CRM (MIT — Activity model, LogsActivity trait, participants), EspoCRM (AGPL — Meeting/Call/Task entities, Calendar tools, reminders, WorkingTime — study only), Chatwoot (MIT — conversation activity timeline pattern)
>
> **⚠️ UI Note**: Calendar and Activity views are **not** standalone sidebar pages. They are integrated as tabs inside the **Campaign Hub** (Sprint 11). This sprint builds the backend APIs, services, and components — the Campaign Hub assembles them into a tabbed layout.

---

## 📋 Sprint Checklist

### Day 1–3: Activity Models + CRUD
- [ ] **T1.1** Create Activity Prisma model (polymorphic: task, call, meeting, email, note)
- [ ] **T1.2** Create ActivityParticipant model (users + contacts as attendees)
- [ ] **T1.3** Create Task CRUD service — priority, due date, status workflow, assignee
- [ ] **T1.4** Create Call CRUD service — start/end time, duration auto-calc, outcome, recording link
- [ ] **T1.5** Create Meeting CRUD service — start/end, location (physical/virtual), attendees, agenda
- [ ] **T1.6** Implement activity ↔ entity linking (activity on contact, company, deal — polymorphic)
- [ ] **T1.7** Emit activity events for unified timeline (reuse Sprint 03 ActivityLog)
- [ ] **T1.8** Create activity completion flow (mark done, reschedule, cancel)

### Day 4–5: Reminders & Notifications
- [ ] **T2.1** Create Reminder model (linked to activity, offset time before start)
- [ ] **T2.2** Create reminder scheduler (BullMQ delayed jobs — enqueue on activity creation)
- [ ] **T2.3** Create reminder delivery service (in-app notification + email)
- [ ] **T2.4** Implement reminder CRUD (add/remove/edit reminders per activity)
- [ ] **T2.5** Create overdue task detection cron (flag tasks past due date)
- [ ] **T2.6** Create daily agenda email (digest of today's tasks/meetings/calls)

### Day 6–8: Calendar View
- [ ] **T3.1** Create calendar API endpoint (activities + tasks by date range)
- [ ] **T3.2** Create calendar frontend (FullCalendar or react-big-calendar integration)
- [ ] **T3.3** Implement month/week/day/agenda views
- [ ] **T3.4** Add calendar event create (click day/time → quick-create modal)
- [ ] **T3.5** Add calendar event drag-resize (reschedule by drag-to-new-time)
- [ ] **T3.6** Add calendar filters (by type: tasks/calls/meetings, by owner, by status)
- [ ] **T3.7** Add team calendar view (see team members' activities side-by-side)

### Day 9–10: Unified Activity Timeline
- [ ] **T4.1** Create unified timeline API — aggregate all activity types for any entity
- [ ] **T4.2** Create timeline component (vertical timeline with type icons + grouping)
- [ ] **T4.3** Add timeline filters (by activity type, by date range, by user)
- [ ] **T4.4** Add inline log actions (quick-log call, quick-add note from timeline)
- [ ] **T4.5** Integrate timeline into Contact detail, Company detail, Deal detail pages

### Day 11–12: Frontend Pages
- [ ] **T5.1** Create Activities list page (DataTable with all activity types)
- [ ] **T5.2** Create Task detail/edit: checklist sub-tasks, priority badge, file attachments
- [ ] **T5.3** Create Call log form: quick-log with outcome selector + notes
- [ ] **T5.4** Create Meeting form: attendees (contacts + users), location, agenda markdown
- [ ] **T5.5** Create Today's Dashboard widget (upcoming activities, overdue tasks, recent calls)
- [ ] **T5.6** Add activity quick-create FAB (floating action button) on all CRM pages

### Day 13–14: Testing & Polish
- [ ] **T6.1** Write activity CRUD E2E tests (task, call, meeting)
- [ ] **T6.2** Write reminder scheduling integration test
- [ ] **T6.3** Write calendar API date-range query test
- [ ] **T6.4** Write timeline aggregation test (contact with mixed activity types)
- [ ] **T6.5** Write overdue detection cron test
- [ ] **T6.6** Tenant isolation verification (activities scoped by org)

---

## 🔧 Detailed Implementation Guide

### T1.1–T1.2: Prisma Schema — Activity Models

```prisma
// Add to packages/database/prisma/schema.prisma

model Activity {
  id           String         @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  orgId        String         @map("org_id") @db.Uuid

  // Type discriminator — Krayin pattern: single table with type column
  type         ActivityType                           // TASK, CALL, MEETING, EMAIL, NOTE
  title        String         @db.VarChar(255)
  description  String?        @db.Text

  // Status — universal workflow
  status       ActivityStatus @default(SCHEDULED)     // SCHEDULED, IN_PROGRESS, COMPLETED, CANCELLED

  // Scheduling
  startAt      DateTime?      @map("start_at")        // When it starts (meetings/calls)
  endAt        DateTime?      @map("end_at")          // When it ends
  dueAt        DateTime?      @map("due_at")          // Deadline (tasks)
  duration     Int?                                    // Duration in minutes (auto-calc or manual)
  isAllDay     Boolean        @default(false) @map("is_all_day")

  // Task-specific
  priority     TaskPriority?  @default(MEDIUM)
  completedAt  DateTime?      @map("completed_at")

  // Call-specific
  callOutcome  CallOutcome?   @map("call_outcome")    // CONNECTED, NO_ANSWER, BUSY, LEFT_VOICEMAIL, WRONG_NUMBER
  callDirection CallDirection? @map("call_direction")  // INBOUND, OUTBOUND

  // Meeting-specific
  location     String?        @db.VarChar(500)        // Physical address or video link
  meetingUrl   String?        @map("meeting_url") @db.VarChar(500)  // Zoom/Meet/Teams link
  agenda       String?        @db.Text

  // Linking — polymorphic (what CRM entity is this activity linked to)
  entityType   String?        @map("entity_type") @db.VarChar(50)  // 'contact', 'company', 'deal'
  entityId     String?        @map("entity_id") @db.Uuid

  // Ownership
  ownerId      String         @map("owner_id") @db.Uuid  // Who owns this activity
  createdById  String         @map("created_by_id") @db.Uuid

  // Flexible
  customAttributes Json?      @map("custom_attributes") @db.JsonB
  metadata     Json?          @db.JsonB               // Call recording URL, attached files, etc.

  // Timestamps
  createdAt    DateTime       @default(now()) @map("created_at")
  updatedAt    DateTime       @updatedAt @map("updated_at")
  deletedAt    DateTime?      @map("deleted_at")

  // Relations
  organization Organization          @relation(fields: [orgId], references: [id])
  owner        User                  @relation("ActivityOwner", fields: [ownerId], references: [id])
  createdBy    User                  @relation("ActivityCreator", fields: [createdById], references: [id])
  participants ActivityParticipant[]
  reminders    Reminder[]
  subTasks     SubTask[]

  @@index([orgId, type])
  @@index([orgId, ownerId])
  @@index([orgId, entityType, entityId])
  @@index([orgId, startAt])
  @@index([orgId, dueAt])
  @@index([orgId, status])
  @@map("activities")
}

model ActivityParticipant {
  id          String    @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  activityId  String    @map("activity_id") @db.Uuid
  
  // Can be a user or a contact
  userId      String?   @map("user_id") @db.Uuid
  contactId   String?   @map("contact_id") @db.Uuid
  
  role        ParticipantRole @default(ATTENDEE)  // ORGANIZER, ATTENDEE, OPTIONAL
  status      ParticipantStatus @default(PENDING) // PENDING, ACCEPTED, DECLINED, TENTATIVE

  activity Activity @relation(fields: [activityId], references: [id], onDelete: Cascade)
  user     User?    @relation(fields: [userId], references: [id])
  contact  Contact? @relation(fields: [contactId], references: [id])

  @@index([activityId])
  @@map("activity_participants")
}

model SubTask {
  id          String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  activityId  String   @map("activity_id") @db.Uuid
  title       String   @db.VarChar(255)
  isCompleted Boolean  @default(false) @map("is_completed")
  sortOrder   Int      @default(0) @map("sort_order")

  activity Activity @relation(fields: [activityId], references: [id], onDelete: Cascade)

  @@index([activityId])
  @@map("sub_tasks")
}

model Reminder {
  id          String       @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  activityId  String       @map("activity_id") @db.Uuid
  
  reminderType ReminderType @map("reminder_type")        // POPUP, EMAIL, BOTH
  offsetMinutes Int        @map("offset_minutes")         // Minutes before activity start
  triggerAt    DateTime    @map("trigger_at")              // Pre-calculated absolute time
  isSent       Boolean     @default(false) @map("is_sent")
  sentAt       DateTime?   @map("sent_at")

  activity Activity @relation(fields: [activityId], references: [id], onDelete: Cascade)

  @@index([triggerAt, isSent])  // Cron query: WHERE triggerAt <= NOW() AND isSent = false
  @@map("reminders")
}

// --- Enums ---

enum ActivityType {
  TASK
  CALL
  MEETING
  EMAIL
  NOTE

  @@map("activity_type")
}

enum ActivityStatus {
  SCHEDULED
  IN_PROGRESS
  COMPLETED
  CANCELLED

  @@map("activity_status")
}

enum TaskPriority {
  LOW
  MEDIUM
  HIGH
  URGENT

  @@map("task_priority")
}

enum CallOutcome {
  CONNECTED
  NO_ANSWER
  BUSY
  LEFT_VOICEMAIL
  WRONG_NUMBER

  @@map("call_outcome")
}

enum CallDirection {
  INBOUND
  OUTBOUND

  @@map("call_direction")
}

enum ParticipantRole {
  ORGANIZER
  ATTENDEE
  OPTIONAL

  @@map("participant_role")
}

enum ParticipantStatus {
  PENDING
  ACCEPTED
  DECLINED
  TENTATIVE

  @@map("participant_status")
}

enum ReminderType {
  POPUP
  EMAIL
  BOTH

  @@map("reminder_type")
}
```

---

### T1.3–T1.8: Activity Service

```typescript
// apps/api/src/modules/activity/activity.service.ts

import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../core/database/prisma.service';
import { EventEmitter2 } from '@nestjs/event-emitter';

@Injectable()
export class ActivityService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly events: EventEmitter2,
  ) {}

  // --- Create any activity type ---
  async create(orgId: string, userId: string, data: CreateActivityDto) {
    // Validate entity link exists
    if (data.entityType && data.entityId) {
      await this.validateEntityLink(orgId, data.entityType, data.entityId);
    }

    // Auto-calculate duration
    let duration = data.duration;
    if (!duration && data.startAt && data.endAt) {
      duration = Math.round((new Date(data.endAt).getTime() - new Date(data.startAt).getTime()) / 60000);
    }

    const activity = await this.prisma.activity.create({
      data: {
        orgId,
        type: data.type,
        title: data.title,
        description: data.description,
        status: data.type === 'NOTE' ? 'COMPLETED' : 'SCHEDULED',
        startAt: data.startAt ? new Date(data.startAt) : undefined,
        endAt: data.endAt ? new Date(data.endAt) : undefined,
        dueAt: data.dueAt ? new Date(data.dueAt) : undefined,
        duration,
        isAllDay: data.isAllDay || false,
        priority: data.priority,
        callOutcome: data.callOutcome,
        callDirection: data.callDirection,
        location: data.location,
        meetingUrl: data.meetingUrl,
        agenda: data.agenda,
        entityType: data.entityType,
        entityId: data.entityId,
        ownerId: data.ownerId || userId,
        createdById: userId,
        metadata: data.metadata,
        // Nested create participants
        participants: data.participants ? {
          create: data.participants.map((p) => ({
            userId: p.userId,
            contactId: p.contactId,
            role: p.role || 'ATTENDEE',
          })),
        } : undefined,
        // Nested create sub-tasks (for TASK type)
        subTasks: data.subTasks ? {
          create: data.subTasks.map((s, i) => ({
            title: s.title,
            sortOrder: i,
          })),
        } : undefined,
      },
      include: {
        participants: { include: { user: { select: { id: true, name: true } }, contact: { select: { id: true, firstName: true, lastName: true } } } },
        subTasks: { orderBy: { sortOrder: 'asc' } },
        owner: { select: { id: true, name: true } },
      },
    });

    // Schedule reminders
    if (data.reminders?.length) {
      await this.scheduleReminders(activity.id, activity.startAt || activity.dueAt!, data.reminders);
    }

    // Log to unified timeline
    this.events.emit('activity.created', { activity, userId, orgId });

    return activity;
  }

  // --- Quick log a call ---
  async logCall(orgId: string, userId: string, data: LogCallDto) {
    return this.create(orgId, userId, {
      type: 'CALL',
      title: data.title || `Call with ${data.contactName || 'Unknown'}`,
      description: data.notes,
      startAt: data.startAt || new Date().toISOString(),
      duration: data.duration || 0,
      callOutcome: data.outcome,
      callDirection: data.direction || 'OUTBOUND',
      entityType: 'contact',
      entityId: data.contactId,
      status: 'COMPLETED', // Already happened
    });
  }

  // --- Complete / Reschedule / Cancel ---
  async markComplete(orgId: string, activityId: string, userId: string) {
    const activity = await this.findById(orgId, activityId);
    if (activity.status === 'COMPLETED') throw new BadRequestException('Already completed');

    const updated = await this.prisma.activity.update({
      where: { id: activityId },
      data: { status: 'COMPLETED', completedAt: new Date() },
    });

    this.events.emit('activity.completed', { activity: updated, userId, orgId });
    return updated;
  }

  async reschedule(orgId: string, activityId: string, userId: string, data: { startAt: string; endAt?: string; dueAt?: string }) {
    await this.findById(orgId, activityId);

    const updated = await this.prisma.activity.update({
      where: { id: activityId },
      data: {
        startAt: data.startAt ? new Date(data.startAt) : undefined,
        endAt: data.endAt ? new Date(data.endAt) : undefined,
        dueAt: data.dueAt ? new Date(data.dueAt) : undefined,
        status: 'SCHEDULED',
        completedAt: null,
      },
    });

    // Reschedule reminders
    await this.prisma.reminder.deleteMany({ where: { activityId } });
    // Re-enqueue reminders if exist...

    this.events.emit('activity.rescheduled', { activity: updated, userId, orgId });
    return updated;
  }

  // --- Calendar: get activities in date range ---
  async getCalendarEvents(orgId: string, query: CalendarQueryDto) {
    const where: any = {
      orgId,
      deletedAt: null,
      OR: [
        { startAt: { gte: new Date(query.startDate), lte: new Date(query.endDate) } },
        { dueAt: { gte: new Date(query.startDate), lte: new Date(query.endDate) } },
      ],
    };

    if (query.types?.length) where.type = { in: query.types };
    if (query.ownerId) where.ownerId = query.ownerId;
    if (query.ownerIds?.length) where.ownerId = { in: query.ownerIds }; // Team calendar

    const activities = await this.prisma.activity.findMany({
      where,
      include: {
        owner: { select: { id: true, name: true } },
        participants: { include: { contact: { select: { id: true, firstName: true, lastName: true } } } },
      },
      orderBy: [{ startAt: 'asc' }, { dueAt: 'asc' }],
    });

    // Transform to calendar event format
    return activities.map((a) => ({
      id: a.id,
      title: a.title,
      start: a.startAt || a.dueAt,
      end: a.endAt || a.startAt || a.dueAt,
      allDay: a.isAllDay,
      type: a.type,
      status: a.status,
      color: this.getTypeColor(a.type),
      owner: a.owner,
      extendedProps: {
        entityType: a.entityType,
        entityId: a.entityId,
        priority: a.priority,
        callOutcome: a.callOutcome,
        location: a.location,
      },
    }));
  }

  // --- Unified Timeline for any entity ---
  async getEntityTimeline(orgId: string, entityType: string, entityId: string, query: TimelineQueryDto) {
    const [activities, activityLogs] = await Promise.all([
      // Explicit activities linked to this entity
      this.prisma.activity.findMany({
        where: { orgId, entityType, entityId, deletedAt: null },
        include: { 
          owner: { select: { id: true, name: true } }, 
          participants: { include: { contact: { select: { id: true, firstName: true, lastName: true } } } },
        },
        orderBy: { createdAt: 'desc' },
        take: query.limit || 50,
      }),
      // Auto-logged changes from ActivityLog (Sprint 03)
      this.prisma.activityLog.findMany({
        where: { orgId, entityType, entityId },
        include: { user: { select: { id: true, name: true } } },
        orderBy: { createdAt: 'desc' },
        take: query.limit || 50,
      }),
    ]);

    // Merge and sort chronologically
    const timeline = [
      ...activities.map((a) => ({
        id: a.id,
        type: 'activity' as const,
        subType: a.type,
        title: a.title,
        description: a.description,
        timestamp: a.createdAt,
        user: a.owner,
        data: a,
      })),
      ...activityLogs.map((l) => ({
        id: l.id,
        type: 'log' as const,
        subType: l.action,
        title: this.getLogTitle(l.action),
        description: null,
        timestamp: l.createdAt,
        user: l.user,
        data: l,
      })),
    ].sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
    .slice(0, query.limit || 50);

    return timeline;
  }

  // --- Overdue task detection ---
  async getOverdueTasks(orgId: string, ownerId?: string) {
    return this.prisma.activity.findMany({
      where: {
        orgId,
        type: 'TASK',
        status: { in: ['SCHEDULED', 'IN_PROGRESS'] },
        dueAt: { lt: new Date() },
        deletedAt: null,
        ...(ownerId ? { ownerId } : {}),
      },
      include: { owner: { select: { id: true, name: true, email: true } } },
      orderBy: { dueAt: 'asc' },
    });
  }

  // --- Today's agenda ---
  async getTodayAgenda(orgId: string, userId: string) {
    const startOfDay = new Date(); startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(); endOfDay.setHours(23, 59, 59, 999);

    const [tasks, meetings, calls, overdue] = await Promise.all([
      this.prisma.activity.findMany({
        where: { orgId, ownerId: userId, type: 'TASK', dueAt: { gte: startOfDay, lte: endOfDay }, status: { not: 'COMPLETED' }, deletedAt: null },
        orderBy: { dueAt: 'asc' },
      }),
      this.prisma.activity.findMany({
        where: { orgId, ownerId: userId, type: 'MEETING', startAt: { gte: startOfDay, lte: endOfDay }, deletedAt: null },
        include: { participants: { include: { contact: true } } },
        orderBy: { startAt: 'asc' },
      }),
      this.prisma.activity.findMany({
        where: { orgId, ownerId: userId, type: 'CALL', startAt: { gte: startOfDay, lte: endOfDay }, deletedAt: null },
        orderBy: { startAt: 'asc' },
      }),
      this.getOverdueTasks(orgId, userId),
    ]);

    return { tasks, meetings, calls, overdue, totalToday: tasks.length + meetings.length + calls.length };
  }

  // --- Helpers ---
  private getTypeColor(type: string): string {
    return { TASK: '#3B82F6', CALL: '#10B981', MEETING: '#8B5CF6', EMAIL: '#F59E0B', NOTE: '#6B7280' }[type] || '#6B7280';
  }

  private getLogTitle(action: string): string {
    return { created: 'Created', updated: 'Updated', deleted: 'Deleted', note_added: 'Note added',
      tag_added: 'Tag added', assigned: 'Assigned', merged: 'Merged', email_sent: 'Email sent',
      call_logged: 'Call logged', stage_changed: 'Stage changed' }[action] || action;
  }

  private async validateEntityLink(orgId: string, entityType: string, entityId: string) {
    const model = { contact: 'contact', company: 'company', deal: 'deal' }[entityType];
    if (!model) throw new BadRequestException(`Invalid entity type: ${entityType}`);
    const entity = await (this.prisma as any)[model].findFirst({ where: { id: entityId, orgId, deletedAt: null } });
    if (!entity) throw new NotFoundException(`${entityType} not found`);
  }

  private async scheduleReminders(activityId: string, eventTime: Date, reminders: { type: string; offsetMinutes: number }[]) {
    const data = reminders.map((r) => ({
      activityId,
      reminderType: r.type as any,
      offsetMinutes: r.offsetMinutes,
      triggerAt: new Date(eventTime.getTime() - r.offsetMinutes * 60000),
    }));
    await this.prisma.reminder.createMany({ data });
    // BullMQ: schedule delayed job for each reminder
    // this.reminderQueue.add('send-reminder', { reminderId }, { delay: triggerAt - now });
  }
}
```

---

### T2.2–T2.3: Reminder Scheduler (BullMQ)

```typescript
// apps/api/src/modules/activity/workers/reminder.worker.ts

import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { PrismaService } from '../../core/database/prisma.service';
import { EventEmitter2 } from '@nestjs/event-emitter';

@Processor('reminders')
export class ReminderWorker extends WorkerHost {
  constructor(
    private readonly prisma: PrismaService,
    private readonly events: EventEmitter2,
  ) { super(); }

  async process(job: Job<{ reminderId: string }>) {
    const reminder = await this.prisma.reminder.findUnique({
      where: { id: job.data.reminderId },
      include: {
        activity: {
          include: { owner: true, participants: { include: { user: true, contact: true } } },
        },
      },
    });

    if (!reminder || reminder.isSent || reminder.activity.status === 'CANCELLED') return;

    // Send in-app notification
    if (reminder.reminderType === 'POPUP' || reminder.reminderType === 'BOTH') {
      this.events.emit('notification.create', {
        userId: reminder.activity.ownerId,
        orgId: reminder.activity.orgId,
        type: 'reminder',
        title: `Reminder: ${reminder.activity.title}`,
        body: `${reminder.activity.type} starts in ${reminder.offsetMinutes} minutes`,
        entityType: 'activity',
        entityId: reminder.activityId,
      });
    }

    // Send email notification
    if (reminder.reminderType === 'EMAIL' || reminder.reminderType === 'BOTH') {
      this.events.emit('email.send', {
        to: reminder.activity.owner.email,
        template: 'activity-reminder',
        data: {
          activityTitle: reminder.activity.title,
          activityType: reminder.activity.type,
          startTime: reminder.activity.startAt || reminder.activity.dueAt,
          location: reminder.activity.location,
        },
      });
    }

    // Mark sent
    await this.prisma.reminder.update({
      where: { id: reminder.id },
      data: { isSent: true, sentAt: new Date() },
    });
  }
}

// --- Cron: Process due reminders (fallback for missed delayed jobs) ---
// apps/api/src/modules/activity/cron/reminder.cron.ts

import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';

@Injectable()
export class ReminderCron {
  constructor(private readonly prisma: PrismaService, private readonly events: EventEmitter2) {}

  @Cron(CronExpression.EVERY_MINUTE)
  async processDueReminders() {
    const dueReminders = await this.prisma.reminder.findMany({
      where: { triggerAt: { lte: new Date() }, isSent: false },
      include: { activity: { include: { owner: true } } },
      take: 100,
    });

    for (const reminder of dueReminders) {
      if (reminder.activity.status === 'CANCELLED') {
        await this.prisma.reminder.update({ where: { id: reminder.id }, data: { isSent: true } });
        continue;
      }
      // Process same as worker above...
      this.events.emit('reminder.due', { reminder });
    }
  }

  // --- Overdue task checker (runs at 9 AM daily) ---
  @Cron('0 9 * * *')
  async checkOverdueTasks() {
    const overdueTasks = await this.prisma.activity.findMany({
      where: {
        type: 'TASK',
        status: { in: ['SCHEDULED', 'IN_PROGRESS'] },
        dueAt: { lt: new Date() },
        deletedAt: null,
      },
      include: { owner: true, organization: true },
    });

    for (const task of overdueTasks) {
      this.events.emit('notification.create', {
        userId: task.ownerId,
        orgId: task.orgId,
        type: 'overdue_task',
        title: `Overdue: ${task.title}`,
        body: `This task was due ${this.daysAgo(task.dueAt!)} days ago`,
        entityType: 'activity',
        entityId: task.id,
      });
    }
  }

  private daysAgo(date: Date): number {
    return Math.floor((Date.now() - date.getTime()) / (1000 * 60 * 60 * 24));
  }
}
```

---

### T3.2: Calendar Frontend

```
apps/web/src/app/(dashboard)/calendar/
├── page.tsx                         # Calendar page with view toggle
├── components/
│   ├── calendar-view.tsx            # FullCalendar wrapper
│   ├── calendar-sidebar.tsx         # Filters: type checkboxes, owner dropdown
│   ├── event-popup.tsx              # Click event → quick view popup
│   ├── event-create-modal.tsx       # Click date → create activity modal
│   └── team-calendar.tsx            # Side-by-side team member calendars
└── hooks/
    ├── use-calendar-events.ts       # React Query: events by date range
    └── use-create-event.ts          # Mutation: create activity from calendar
```

#### Calendar Integration

```tsx
// apps/web/src/app/(dashboard)/calendar/components/calendar-view.tsx
'use client';

import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import listPlugin from '@fullcalendar/list';
import { useCalendarEvents } from '../hooks/use-calendar-events';

export function CalendarView({ filters }: { filters: CalendarFilters }) {
  const calendarRef = useRef<any>(null);
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const { data: events } = useCalendarEvents(dateRange, filters);

  return (
    <div className="calendar-container" style={{ '--fc-border-color': 'var(--color-border)' } as any}>
      <FullCalendar
        ref={calendarRef}
        plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin, listPlugin]}
        initialView="dayGridMonth"
        headerToolbar={{
          left: 'prev,next today',
          center: 'title',
          right: 'dayGridMonth,timeGridWeek,timeGridDay,listWeek',
        }}
        events={events || []}
        editable={true}          // Drag to reschedule
        selectable={true}        // Click to create
        selectMirror={true}
        dayMaxEvents={3}         // "+2 more" if > 3 events
        eventClick={(info) => openEventPopup(info.event)}
        select={(info) => openCreateModal(info.start, info.end, info.allDay)}
        eventDrop={(info) => handleEventReschedule(info.event)}
        eventResize={(info) => handleEventResize(info.event)}
        datesSet={(info) => setDateRange({ start: info.startStr, end: info.endStr })}
        // Premium dark theme colors
        eventColor="transparent"
        eventBorderColor="transparent"
        eventContent={(arg) => <CustomEventContent event={arg.event} />}
      />
    </div>
  );
}

function CustomEventContent({ event }: { event: any }) {
  const typeColors: Record<string, string> = {
    TASK: '#3B82F6', CALL: '#10B981', MEETING: '#8B5CF6', EMAIL: '#F59E0B', NOTE: '#6B7280',
  };
  const color = typeColors[event.extendedProps.type] || '#6B7280';
  const icons: Record<string, string> = {
    TASK: '☑', CALL: '📞', MEETING: '🤝', EMAIL: '✉️', NOTE: '📝',
  };

  return (
    <div className="flex items-center gap-1 px-1.5 py-0.5 rounded text-xs" style={{ backgroundColor: `${color}20`, color }}>
      <span>{icons[event.extendedProps.type]}</span>
      <span className="truncate font-medium">{event.title}</span>
    </div>
  );
}
```

---

### T4.2: Timeline Component

```tsx
// apps/web/src/components/timeline/activity-timeline.tsx

const typeIcons: Record<string, { icon: string; color: string }> = {
  TASK:     { icon: '☑️', color: '#3B82F6' },
  CALL:     { icon: '📞', color: '#10B981' },
  MEETING:  { icon: '🤝', color: '#8B5CF6' },
  EMAIL:    { icon: '✉️', color: '#F59E0B' },
  NOTE:     { icon: '📝', color: '#6B7280' },
  created:  { icon: '✨', color: '#34D399' },
  updated:  { icon: '✏️', color: '#60A5FA' },
  deleted:  { icon: '🗑️', color: '#F87171' },
  assigned: { icon: '👤', color: '#A78BFA' },
  stage_changed: { icon: '🔄', color: '#FBBF24' },
  merged:   { icon: '🔗', color: '#F472B6' },
};

export function ActivityTimeline({ entityType, entityId }: Props) {
  const { data: timeline } = useTimeline(entityType, entityId);

  return (
    <div className="relative pl-6">
      {/* Vertical line */}
      <div className="absolute left-2.5 top-0 bottom-0 w-px" style={{ background: 'var(--color-border)' }} />

      {timeline?.map((item: any, i: number) => {
        const meta = typeIcons[item.subType] || { icon: '●', color: '#6B7280' };
        return (
          <div key={item.id} className="relative mb-4 pl-6">
            {/* Dot on timeline */}
            <div
              className="absolute left-[-13px] w-5 h-5 rounded-full flex items-center justify-center text-xs"
              style={{ backgroundColor: `${meta.color}20`, border: `2px solid ${meta.color}` }}
            >
              {meta.icon}
            </div>

            {/* Content */}
            <div className="rounded-lg p-3" style={{ background: 'var(--color-bg-secondary)' }}>
              <div className="flex justify-between items-start">
                <h4 className="text-sm font-medium" style={{ color: 'var(--color-text-primary)' }}>
                  {item.title}
                </h4>
                <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                  {formatRelativeTime(item.timestamp)}
                </span>
              </div>
              {item.description && (
                <p className="text-xs mt-1" style={{ color: 'var(--color-text-secondary)' }}>
                  {item.description}
                </p>
              )}
              {/* Show field changes for 'updated' type */}
              {item.subType === 'updated' && item.data.changes && (
                <div className="mt-2 text-xs space-y-1">
                  {Object.entries(item.data.changes).map(([field, change]: [string, any]) => (
                    <div key={field} style={{ color: 'var(--color-text-secondary)' }}>
                      <span className="font-medium">{field}</span>:{' '}
                      <span className="line-through text-red-400">{change.old}</span>
                      {' → '}
                      <span className="text-green-400">{change.new}</span>
                    </div>
                  ))}
                </div>
              )}
              <span className="text-[11px] mt-1 block" style={{ color: 'var(--color-text-muted)' }}>
                by {item.user?.name || 'System'}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
```

---

## 📦 Extraction Sources for This Sprint

| Task | Source Repo | What to Extract | License | Action |
|:--|:--|:--|:--|:--|
| Activity model + LogsActivity | Krayin CRM | `Activity.php`, `LogsActivity.php` trait | ✅ MIT | Port schema + trait concept |
| Activity participants | Krayin CRM | `ActivityParticipant` model | ✅ MIT | Port to Prisma |
| Meeting/Call/Task entities | EspoCRM | `Meeting.php`, `Call.php`, `Task.php` entities | ⚠️ AGPL | **Study field structure, rebuild** |
| Calendar tools | EspoCRM | `Tools/Calendar/` (API), FullCalendar config | ⚠️ AGPL | **Study API design, rebuild** |
| Reminders system | EspoCRM | `Tools/Reminder/` (popup + email) | ⚠️ AGPL | **Study pattern, rebuild with BullMQ** |
| Activity stream | EspoCRM | `Tools/Stream/` (29 files, per-entity feed) | ⚠️ AGPL | **Study timeline concept, rebuild** |
| WorkingTime calendar | EspoCRM | `Tools/WorkingTime/` (15 files) | ⚠️ AGPL | **Future: study pattern** |
| Timeline UI pattern | Chatwoot | Conversation activity feed UI | ✅ MIT | Adapt timeline component concept |

---

## ✅ Sprint 05 Acceptance Criteria

| # | Criteria | How to Verify |
|:--|:--|:--|
| AC1 | Task CRUD with subtasks, priority, due date | POST task → subtasks created, priority visible |
| AC2 | Call log with outcome + duration | Log call → duration calculated, outcome saved |
| AC3 | Meeting with attendees (users + contacts) | Create meeting → participant list shows users and contacts |
| AC4 | Activities link to contacts, companies, deals | Create activity on contact detail → appears in contact timeline |
| AC5 | Calendar shows month/week/day/agenda views | Calendar page renders, view toggle switches |
| AC6 | Calendar drag-reschedule works | Drag meeting to new time → startAt updates, calendar re-renders |
| AC7 | Reminders fire on schedule | Create meeting with 15min reminder → notification sent at correct time |
| AC8 | Overdue tasks flagged daily | Task past due → owner gets overdue notification |
| AC9 | Unified timeline aggregates all types | Contact timeline shows: notes + calls + updates + stage changes |
| AC10 | Today's agenda returns correct data | GET `/activities/today` → tasks + meetings + calls for current day |
| AC11 | Quick-log call from contact detail | Click "Log Call" on contact → call activity created + logged |
| AC12 | Tenant isolation: activities scoped by org | Org A activities invisible to Org B |

---

## 🔗 Module Structure After Sprint 05

```
apps/api/src/modules/
├── auth/          (Sprint 02)
├── organization/  (Sprint 02)
├── user/          (Sprint 02)
├── team/          (Sprint 02)
├── contact/       (Sprint 03)
├── company/       (Sprint 03)
├── tag/           (Sprint 03)
├── deal/          (Sprint 04)
├── activity/
│   ├── activity.module.ts
│   ├── activity.controller.ts
│   ├── activity.service.ts
│   ├── calendar.controller.ts          # Calendar-specific endpoints
│   ├── timeline.controller.ts          # Unified timeline endpoints
│   ├── services/
│   │   ├── reminder.service.ts
│   │   └── agenda.service.ts
│   ├── workers/
│   │   └── reminder.worker.ts          # BullMQ: process due reminders
│   ├── cron/
│   │   └── reminder.cron.ts            # Every-minute check + daily overdue
│   ├── dto/
│   │   ├── create-activity.dto.ts
│   │   ├── log-call.dto.ts
│   │   ├── calendar-query.dto.ts
│   │   └── timeline-query.dto.ts
│   └── listeners/
│       └── activity-log.listener.ts    # Log activities to ActivityLog
├── shared/        (Sprint 01–03)
├── core/          (Sprint 01)
└── health/        (Sprint 01)
```

---

## 🔄 Retrospective Template

| Metric | Planned | Actual |
|:--|:--|:--|
| Duration | 14 days | |
| Lines Extracted | ~150 (Krayin activity model + trait pattern) | |
| Lines Written New | ~3800 | |
| Extraction Ratio | ~4% (activities mostly new, EspoCRM studied only) | |
| MIT Lines | ~150 (Krayin Activity/Participants) | |
| AGPL Lines | 0 (EspoCRM patterns studied, fully rewritten) | |
| DB Migrations | 1 (Activity, ActivityParticipant, SubTask, Reminder) | |
| API Endpoints | ~16 (activities: 7, calendar: 3, timeline: 2, agenda: 2, reminders: 2) | |
| UI Pages | 4 (calendar, activity list, today's agenda widget, timeline component) | |
| Tests Written | ~15 (CRUD, reminders, calendar, timeline, overdue, isolation) | |

---

> **Next Sprint**: [Sprint_06_Email_Integration.md](Sprint_06_Email_Integration.md) — IMAP/SMTP email sync, threading, templates, auto-link to CRM entities  
> **Phase 1 Status**: 5 of 8 sprints complete → core CRM entities operational
