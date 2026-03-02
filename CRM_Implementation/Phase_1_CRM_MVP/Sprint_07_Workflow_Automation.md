# Sprint 07: Workflow Automation Engine

> **Phase**: 1 — CRM MVP | **Duration**: 2 weeks (Days 85–98)  
> **Goal**: Event-driven workflow engine with triggers, conditions, and automated actions across all CRM entities  
> **Status**: `NOT_STARTED`  
> **Prerequisites**: Sprint 06 completed (all CRM entities — contacts, deals, activities, emails — operational)  
> **Key Extraction Sources**: Krayin CRM (MIT — Automation package, Entity listeners, Validator, config-driven triggers), EspoCRM (AGPL — Formula Engine 202 files, 168+ functions — study architecture only), Chatwoot (MIT — automation_rules table, event-driven Wisper pattern)

---

## 📋 Sprint Checklist

### Day 1–3: Workflow Engine Core
- [ ] **T1.1** Create Workflow, WorkflowAction, WorkflowExecution Prisma models
- [ ] **T1.2** Build WorkflowEngine service — event listener that evaluates matching workflows
- [ ] **T1.3** Define trigger event registry (entity.created, entity.updated, entity.deleted, time-based)
- [ ] **T1.4** Build ConditionEvaluator — JSON-based condition tree (AND/OR + field operators)
- [ ] **T1.5** Build ActionExecutor — dispatcher for action types (send_email, update_field, create_activity, etc.)
- [ ] **T1.6** Register all existing entity events into the trigger system
- [ ] **T1.7** Add workflow execution logging (track every run: trigger, conditions matched, actions taken, errors)

### Day 4–6: Action Types Implementation
- [ ] **T2.1** Action: Send Email (pick template + resolve recipient from entity context)
- [ ] **T2.2** Action: Update Field (set any field on the trigger entity)
- [ ] **T2.3** Action: Create Activity (auto-create task/call/meeting linked to entity)
- [ ] **T2.4** Action: Assign Owner (transfer deal/contact to specific user or round-robin)
- [ ] **T2.5** Action: Add Tag (apply tag to entity)
- [ ] **T2.6** Action: Move Deal Stage (auto-progress deal in pipeline)
- [ ] **T2.7** Action: Send Notification (in-app notification to user/team)
- [ ] **T2.8** Action: Webhook (POST to external URL with entity data)
- [ ] **T2.9** Action: Wait/Delay (schedule action execution after N minutes/hours/days)
- [ ] **T2.10** Action: Create Deal (from contact trigger — auto-create deal when contact meets criteria)

### Day 7–8: Time-Based & Scheduled Workflows
- [ ] **T3.1** Implement time-based triggers (e.g., "deal.stageChangedAt > 7 days ago")
- [ ] **T3.2** Create workflow scheduler cron (evaluate time-based conditions every 15 min)
- [ ] **T3.3** Implement recurring workflows (daily digest, weekly follow-up reminders)
- [ ] **T3.4** Implement deal rotten day auto-actions (trigger when deal exceeds rotten threshold)
- [ ] **T3.5** Implement contact follow-up triggers (trigger when lastContactedAt > N days)

### Day 9–11: Visual Workflow Builder Frontend
- [ ] **T4.1** Create workflow list page (active/inactive toggle, execution count, last run)
- [ ] **T4.2** Create workflow builder form — step-by-step UI:
  - Step 1: Select trigger entity + event
  - Step 2: Define conditions (nested AND/OR groups)
  - Step 3: Define actions (ordered list with config per action type)
- [ ] **T4.3** Create condition builder component (field → operator → value, nested groups)
- [ ] **T4.4** Create action config components (per action type: email template picker, field selector, etc.)
- [ ] **T4.5** Create workflow execution log viewer (timeline of runs, success/failure, action results)
- [ ] **T4.6** Add workflow toggle (activate/deactivate) and duplicate workflow

### Day 12–14: Testing & Polish
- [ ] **T5.1** Write engine integration test (trigger event → conditions matched → actions executed)
- [ ] **T5.2** Write condition evaluator unit tests (AND/OR, nested, all operators)
- [ ] **T5.3** Write each action type integration test
- [ ] **T5.4** Write time-based workflow test (cron picks up due workflows)
- [ ] **T5.5** Write workflow execution log test
- [ ] **T5.6** Write error handling test (action failure → log error, continue other actions)
- [ ] **T5.7** Tenant isolation: workflows scoped by org

---

## 🔧 Detailed Implementation Guide

### T1.1: Prisma Schema — Workflow Models

```prisma
// Add to packages/database/prisma/schema.prisma

model Workflow {
  id            String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  orgId         String   @map("org_id") @db.Uuid

  name          String   @db.VarChar(100)
  description   String?  @db.Text

  // Trigger — Krayin pattern: entity_type + event
  entityType    String   @map("entity_type") @db.VarChar(50)  // 'contact', 'deal', 'activity', 'email'
  triggerEvent  String   @map("trigger_event") @db.VarChar(50) // 'created', 'updated', 'deleted', 'stage_changed', 'time_based'

  // Time-based trigger config (for scheduled workflows)
  triggerConfig Json?    @map("trigger_config") @db.JsonB
  // e.g. { "field": "stageChangedAt", "operator": "older_than", "value": 7, "unit": "days" }
  // e.g. { "schedule": "0 9 * * *" } for daily at 9 AM

  // Conditions — nested AND/OR tree
  conditions    Json?    @db.JsonB
  // { "logic": "AND", "groups": [{"field": "contactType", "operator": "eq", "value": "LEAD"}, ...] }

  // Actions — ordered list
  actions       Json     @db.JsonB
  // [{ "type": "send_email", "config": { "templateId": "...", "to": "entity.email" }, "order": 0 }, ...]

  // State
  isActive      Boolean  @default(true) @map("is_active")
  executionCount Int     @default(0) @map("execution_count")
  lastExecutedAt DateTime? @map("last_executed_at")

  // Metadata
  createdById   String   @map("created_by_id") @db.Uuid
  createdAt     DateTime @default(now()) @map("created_at")
  updatedAt     DateTime @updatedAt @map("updated_at")

  // Relations
  organization Organization       @relation(fields: [orgId], references: [id])
  createdBy    User               @relation(fields: [createdById], references: [id])
  executions   WorkflowExecution[]

  @@index([orgId, entityType, triggerEvent])
  @@index([orgId, isActive])
  @@map("workflows")
}

model WorkflowExecution {
  id            String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  workflowId    String   @map("workflow_id") @db.Uuid
  orgId         String   @map("org_id") @db.Uuid

  // What triggered it
  entityType    String   @map("entity_type") @db.VarChar(50)
  entityId      String   @map("entity_id") @db.Uuid
  triggerEvent  String   @map("trigger_event") @db.VarChar(50)

  // Results
  status        WorkflowExecutionStatus @default(RUNNING)
  conditionsMet Boolean  @default(true) @map("conditions_met")
  actionsRun    Json?    @map("actions_run") @db.JsonB
  // [{ "type": "send_email", "status": "success", "result": {...}, "durationMs": 120 }, ...]
  error         String?  @db.Text
  durationMs    Int?     @map("duration_ms")

  startedAt     DateTime @default(now()) @map("started_at")
  completedAt   DateTime? @map("completed_at")

  workflow   Workflow     @relation(fields: [workflowId], references: [id], onDelete: Cascade)
  organization Organization @relation(fields: [orgId], references: [id])

  @@index([workflowId, startedAt])
  @@index([orgId, startedAt])
  @@map("workflow_executions")
}

enum WorkflowExecutionStatus {
  RUNNING
  SUCCESS
  PARTIAL_FAILURE
  FAILED
  SKIPPED

  @@map("workflow_execution_status")
}
```

---

### T1.2–T1.6: Workflow Engine

```typescript
// apps/api/src/modules/workflow/workflow-engine.service.ts
// Core engine — Krayin pattern: listen for entity events, match workflows, execute actions

import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { PrismaService } from '../core/database/prisma.service';
import { ConditionEvaluator } from './services/condition-evaluator.service';
import { ActionExecutor } from './services/action-executor.service';

@Injectable()
export class WorkflowEngine {
  private readonly logger = new Logger(WorkflowEngine.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly conditionEvaluator: ConditionEvaluator,
    private readonly actionExecutor: ActionExecutor,
  ) {}

  // --- Event Listeners (registered for all CRM entity events) ---

  @OnEvent('contact.created')
  async onContactCreated(payload: any) { await this.process('contact', 'created', payload); }

  @OnEvent('contact.updated')
  async onContactUpdated(payload: any) { await this.process('contact', 'updated', payload); }

  @OnEvent('contact.deleted')
  async onContactDeleted(payload: any) { await this.process('contact', 'deleted', payload); }

  @OnEvent('deal.created')
  async onDealCreated(payload: any) { await this.process('deal', 'created', payload); }

  @OnEvent('deal.updated')
  async onDealUpdated(payload: any) { await this.process('deal', 'updated', payload); }

  @OnEvent('deal.stageChanged')
  async onDealStageChanged(payload: any) { await this.process('deal', 'stage_changed', payload); }

  @OnEvent('activity.created')
  async onActivityCreated(payload: any) { await this.process('activity', 'created', payload); }

  @OnEvent('activity.completed')
  async onActivityCompleted(payload: any) { await this.process('activity', 'completed', payload); }

  @OnEvent('email.received')
  async onEmailReceived(payload: any) { await this.process('email', 'received', payload); }

  @OnEvent('email.sent')
  async onEmailSent(payload: any) { await this.process('email', 'sent', payload); }

  // --- Core Processing (Krayin Listener/Entity.php pattern adapted) ---

  private async process(entityType: string, triggerEvent: string, payload: any) {
    const { orgId } = payload;
    if (!orgId) return;

    // Find matching active workflows
    const workflows = await this.prisma.workflow.findMany({
      where: {
        orgId,
        entityType,
        triggerEvent,
        isActive: true,
      },
    });

    for (const workflow of workflows) {
      await this.executeWorkflow(workflow, payload);
    }
  }

  private async executeWorkflow(workflow: any, payload: any) {
    const startTime = Date.now();
    const entity = this.extractEntity(payload);

    // Create execution log
    const execution = await this.prisma.workflowExecution.create({
      data: {
        workflowId: workflow.id,
        orgId: workflow.orgId,
        entityType: workflow.entityType,
        entityId: entity?.id || 'unknown',
        triggerEvent: workflow.triggerEvent,
        status: 'RUNNING',
      },
    });

    try {
      // Step 1: Evaluate conditions
      const conditionsMet = workflow.conditions
        ? this.conditionEvaluator.evaluate(workflow.conditions, entity, payload)
        : true;

      if (!conditionsMet) {
        await this.prisma.workflowExecution.update({
          where: { id: execution.id },
          data: {
            status: 'SKIPPED',
            conditionsMet: false,
            completedAt: new Date(),
            durationMs: Date.now() - startTime,
          },
        });
        return;
      }

      // Step 2: Execute actions in order
      const actions = (workflow.actions as any[]).sort((a, b) => (a.order || 0) - (b.order || 0));
      const actionResults = [];
      let hasFailure = false;

      for (const action of actions) {
        // Handle delay actions
        if (action.type === 'wait') {
          // Schedule remaining actions via BullMQ delayed job
          await this.scheduleDelayedActions(workflow, execution.id, payload, action, actions);
          break;
        }

        const actionStart = Date.now();
        try {
          const result = await this.actionExecutor.execute(action, entity, payload, workflow.orgId);
          actionResults.push({
            type: action.type,
            status: 'success',
            result,
            durationMs: Date.now() - actionStart,
          });
        } catch (err: any) {
          hasFailure = true;
          actionResults.push({
            type: action.type,
            status: 'failed',
            error: err.message,
            durationMs: Date.now() - actionStart,
          });
          this.logger.warn(`Workflow ${workflow.name}: action ${action.type} failed: ${err.message}`);
          // Continue to next action — don't abort entire workflow
        }
      }

      // Update execution log
      await this.prisma.workflowExecution.update({
        where: { id: execution.id },
        data: {
          status: hasFailure ? 'PARTIAL_FAILURE' : 'SUCCESS',
          conditionsMet: true,
          actionsRun: actionResults,
          completedAt: new Date(),
          durationMs: Date.now() - startTime,
        },
      });

      // Increment workflow execution count
      await this.prisma.workflow.update({
        where: { id: workflow.id },
        data: { executionCount: { increment: 1 }, lastExecutedAt: new Date() },
      });

    } catch (err: any) {
      await this.prisma.workflowExecution.update({
        where: { id: execution.id },
        data: {
          status: 'FAILED',
          error: err.message,
          completedAt: new Date(),
          durationMs: Date.now() - startTime,
        },
      });
      this.logger.error(`Workflow ${workflow.name} failed: ${err.message}`);
    }
  }

  private extractEntity(payload: any): any {
    return payload.contact || payload.deal || payload.activity || payload.email || payload;
  }

  private async scheduleDelayedActions(workflow: any, executionId: string, payload: any, waitAction: any, allActions: any[]) {
    const delayMs = this.parseDelay(waitAction.config);
    const remainingActions = allActions.filter((a) => (a.order || 0) > (waitAction.order || 0));
    // Schedule via BullMQ...
    // this.workflowQueue.add('delayed-actions', { workflowId, executionId, payload, actions: remainingActions }, { delay: delayMs });
  }

  private parseDelay(config: { value: number; unit: string }): number {
    const multipliers: Record<string, number> = { minutes: 60000, hours: 3600000, days: 86400000 };
    return config.value * (multipliers[config.unit] || 60000);
  }
}
```

---

### T1.4: Condition Evaluator

```typescript
// apps/api/src/modules/workflow/services/condition-evaluator.service.ts
// Krayin Validator pattern + Chatwoot automation_rules conditions

export interface ConditionGroup {
  logic: 'AND' | 'OR';
  conditions: (ConditionRule | ConditionGroup)[];
}

export interface ConditionRule {
  field: string;          // 'contactType', 'deal.value', 'stage.name', 'customAttributes.industry'
  operator: string;       // 'eq', 'neq', 'contains', 'gt', 'lt', 'in', 'not_in', 'is_null', 'changed_to', 'changed_from'
  value: any;
}

@Injectable()
export class ConditionEvaluator {

  evaluate(conditionGroup: ConditionGroup, entity: any, payload?: any): boolean {
    const { logic, conditions } = conditionGroup;

    const results = conditions.map((condition) => {
      if ('logic' in condition) {
        return this.evaluate(condition as ConditionGroup, entity, payload);
      }
      return this.evaluateRule(condition as ConditionRule, entity, payload);
    });

    return logic === 'AND'
      ? results.every(Boolean)
      : results.some(Boolean);
  }

  private evaluateRule(rule: ConditionRule, entity: any, payload?: any): boolean {
    const fieldValue = this.resolveField(rule.field, entity, payload);

    switch (rule.operator) {
      case 'eq':          return fieldValue === rule.value;
      case 'neq':         return fieldValue !== rule.value;
      case 'contains':    return String(fieldValue || '').toLowerCase().includes(String(rule.value).toLowerCase());
      case 'not_contains':return !String(fieldValue || '').toLowerCase().includes(String(rule.value).toLowerCase());
      case 'starts_with': return String(fieldValue || '').toLowerCase().startsWith(String(rule.value).toLowerCase());
      case 'gt':          return Number(fieldValue) > Number(rule.value);
      case 'gte':         return Number(fieldValue) >= Number(rule.value);
      case 'lt':          return Number(fieldValue) < Number(rule.value);
      case 'lte':         return Number(fieldValue) <= Number(rule.value);
      case 'in':          return (rule.value as any[]).includes(fieldValue);
      case 'not_in':      return !(rule.value as any[]).includes(fieldValue);
      case 'is_null':     return fieldValue === null || fieldValue === undefined;
      case 'is_not_null': return fieldValue !== null && fieldValue !== undefined;
      case 'is_empty':    return !fieldValue || String(fieldValue).trim() === '';
      case 'is_not_empty':return !!fieldValue && String(fieldValue).trim() !== '';
      // Change-tracking operators (use payload.changes from update events)
      case 'changed_to':  return payload?.changes?.[rule.field]?.new === rule.value;
      case 'changed_from':return payload?.changes?.[rule.field]?.old === rule.value;
      case 'changed':     return !!payload?.changes?.[rule.field];
      default:            return false;
    }
  }

  // Resolve dot-notation fields: 'deal.value', 'stage.name', 'customAttributes.industry'
  private resolveField(path: string, entity: any, payload?: any): any {
    // Special: check payload changes first for 'changed_*' operators
    const parts = path.split('.');
    let current = entity;
    for (const part of parts) {
      if (current === null || current === undefined) return undefined;
      current = current[part];
    }
    return current;
  }
}
```

---

### T2.1–T2.10: Action Executor (All Action Types)

```typescript
// apps/api/src/modules/workflow/services/action-executor.service.ts

import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma.service';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { TemplateService } from '../../email/services/template.service';
import { EmailSendService } from '../../email/services/email-send.service';

export interface WorkflowAction {
  type: string;
  config: Record<string, any>;
  order: number;
}

@Injectable()
export class ActionExecutor {
  private readonly actions: Map<string, (config: any, entity: any, payload: any, orgId: string) => Promise<any>>;

  constructor(
    private readonly prisma: PrismaService,
    private readonly events: EventEmitter2,
    private readonly templateService: TemplateService,
    private readonly emailService: EmailSendService,
  ) {
    this.actions = new Map([
      ['send_email', this.sendEmail.bind(this)],
      ['update_field', this.updateField.bind(this)],
      ['create_activity', this.createActivity.bind(this)],
      ['assign_owner', this.assignOwner.bind(this)],
      ['add_tag', this.addTag.bind(this)],
      ['move_deal_stage', this.moveDealStage.bind(this)],
      ['send_notification', this.sendNotification.bind(this)],
      ['webhook', this.sendWebhook.bind(this)],
      ['create_deal', this.createDeal.bind(this)],
    ]);
  }

  async execute(action: WorkflowAction, entity: any, payload: any, orgId: string): Promise<any> {
    const handler = this.actions.get(action.type);
    if (!handler) throw new Error(`Unknown action type: ${action.type}`);
    return handler(action.config, entity, payload, orgId);
  }

  // --- Action: Send Email ---
  private async sendEmail(config: any, entity: any, _payload: any, orgId: string) {
    // config: { templateId, emailAccountId, to: 'entity.email' | 'entity.owner.email' | 'static@email.com' }
    const recipient = this.resolveValue(config.to, entity);
    if (!recipient) throw new Error('No recipient email found');

    const rendered = await this.templateService.renderTemplate(orgId, config.templateId, {
      contactId: entity.contactId || entity.id,
      dealId: entity.dealId || entity.id,
      companyId: entity.companyId,
      userId: entity.ownerId,
    });

    return this.emailService.send(orgId, 'system', {
      emailAccountId: config.emailAccountId,
      to: [recipient],
      subject: rendered.subject,
      bodyHtml: rendered.bodyHtml,
      dealId: entity.dealId || entity.id,
    });
  }

  // --- Action: Update Field ---
  private async updateField(config: any, entity: any, _payload: any, orgId: string) {
    // config: { field: 'status', value: 'CUSTOMER' } or { field: 'customAttributes.qualified', value: true }
    const model = this.getModelName(entity);
    const updateData: any = {};

    if (config.field.startsWith('customAttributes.')) {
      const attrKey = config.field.replace('customAttributes.', '');
      const current = entity.customAttributes || {};
      updateData.customAttributes = { ...current, [attrKey]: config.value };
    } else {
      updateData[config.field] = config.value;
    }

    return (this.prisma as any)[model].update({
      where: { id: entity.id },
      data: updateData,
    });
  }

  // --- Action: Create Activity ---
  private async createActivity(config: any, entity: any, _payload: any, orgId: string) {
    // config: { type: 'TASK', title: 'Follow up with {{contact.firstName}}', dueInDays: 3, assignTo: 'entity.ownerId' }
    const title = this.interpolate(config.title, entity);
    const assignTo = this.resolveValue(config.assignTo || 'entity.ownerId', entity);

    return this.prisma.activity.create({
      data: {
        orgId,
        type: config.type || 'TASK',
        title,
        status: 'SCHEDULED',
        dueAt: config.dueInDays ? new Date(Date.now() + config.dueInDays * 86400000) : undefined,
        priority: config.priority || 'MEDIUM',
        entityType: this.getEntityType(entity),
        entityId: entity.id,
        ownerId: assignTo,
        createdById: assignTo,
      },
    });
  }

  // --- Action: Assign Owner (with round-robin) ---
  private async assignOwner(config: any, entity: any, _payload: any, orgId: string) {
    // config: { mode: 'specific', userId: '...' } or { mode: 'round_robin', teamUserIds: [...] }
    let newOwnerId: string;

    if (config.mode === 'round_robin') {
      // Get last assigned index from org settings or use execution count
      const orgUsers = config.teamUserIds as string[];
      const assignCount = await this.prisma.workflowExecution.count({
        where: { orgId, status: 'SUCCESS' },
      });
      newOwnerId = orgUsers[assignCount % orgUsers.length];
    } else {
      newOwnerId = config.userId;
    }

    const model = this.getModelName(entity);
    return (this.prisma as any)[model].update({
      where: { id: entity.id },
      data: { ownerId: newOwnerId },
    });
  }

  // --- Action: Add Tag ---
  private async addTag(config: any, entity: any, _payload: any, orgId: string) {
    // config: { tagId: '...' } or { tagName: 'Hot Lead', tagColor: '#EF4444' }
    let tagId = config.tagId;
    if (!tagId && config.tagName) {
      const tag = await this.prisma.tag.upsert({
        where: { orgId_name: { orgId, name: config.tagName } },
        create: { orgId, name: config.tagName, color: config.tagColor || '#6B7280' },
        update: {},
      });
      tagId = tag.id;
    }

    const junctionModel = `tagsOn${this.capitalize(this.getEntityType(entity))}s`;
    const entityIdField = `${this.getEntityType(entity)}Id`;
    await (this.prisma as any)[junctionModel].upsert({
      where: { [`${entityIdField}_tagId`]: { [entityIdField]: entity.id, tagId } },
      create: { [entityIdField]: entity.id, tagId },
      update: {},
    });
  }

  // --- Action: Move Deal Stage ---
  private async moveDealStage(config: any, entity: any, _payload: any, orgId: string) {
    // config: { stageId: '...' } or { stageCode: 'negotiation' }
    if (entity.pipelineId) {
      const stage = config.stageId
        ? await this.prisma.pipelineStage.findUnique({ where: { id: config.stageId } })
        : await this.prisma.pipelineStage.findFirst({ where: { pipelineId: entity.pipelineId, code: config.stageCode } });

      if (stage) {
        return this.prisma.deal.update({
          where: { id: entity.id },
          data: { stageId: stage.id, lastStageId: entity.stageId, stageChangedAt: new Date() },
        });
      }
    }
  }

  // --- Action: Send Notification ---
  private async sendNotification(config: any, entity: any, _payload: any, orgId: string) {
    // config: { to: 'entity.ownerId' | 'userId', title: '...', body: '...' }
    const userId = this.resolveValue(config.to, entity);
    this.events.emit('notification.create', {
      userId,
      orgId,
      type: 'workflow',
      title: this.interpolate(config.title, entity),
      body: this.interpolate(config.body || '', entity),
      entityType: this.getEntityType(entity),
      entityId: entity.id,
    });
  }

  // --- Action: Webhook (POST to external URL) ---
  private async sendWebhook(config: any, entity: any, payload: any, orgId: string) {
    // config: { url: 'https://...', headers: {...}, includeEntity: true }
    const body = config.includeEntity
      ? { event: payload.triggerEvent || 'workflow_action', entity, orgId, timestamp: new Date().toISOString() }
      : { event: payload.triggerEvent || 'workflow_action', entityId: entity.id, orgId };

    const response = await fetch(config.url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...config.headers },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(10000), // 10s timeout
    });

    return { status: response.status, statusText: response.statusText };
  }

  // --- Action: Create Deal from Contact ---
  private async createDeal(config: any, entity: any, _payload: any, orgId: string) {
    // config: { pipelineId, stageId, title: 'Deal for {{contact.firstName}}', value: 0 }
    return this.prisma.deal.create({
      data: {
        orgId,
        title: this.interpolate(config.title || 'New Deal', entity),
        pipelineId: config.pipelineId,
        stageId: config.stageId,
        value: config.value || 0,
        contactId: entity.id,
        companyId: entity.companyId,
        ownerId: entity.ownerId,
      },
    });
  }

  // --- Helpers ---
  private resolveValue(path: string, entity: any): any {
    if (!path?.startsWith('entity.')) return path; // Static value
    const fieldPath = path.replace('entity.', '');
    return fieldPath.split('.').reduce((obj, key) => obj?.[key], entity);
  }

  private interpolate(template: string, entity: any): string {
    return template.replace(/\{\{(\w+(?:\.\w+)*)\}\}/g, (_, path) => {
      return path.split('.').reduce((obj: any, key: string) => obj?.[key], entity) || '';
    });
  }

  private getEntityType(entity: any): string {
    if (entity.contactType !== undefined) return 'contact';
    if (entity.pipelineId !== undefined) return 'deal';
    if (entity.type && ['TASK','CALL','MEETING','EMAIL','NOTE'].includes(entity.type)) return 'activity';
    return 'entity';
  }

  private getModelName(entity: any): string {
    const type = this.getEntityType(entity);
    return { contact: 'contact', deal: 'deal', activity: 'activity', company: 'company' }[type] || 'contact';
  }

  private capitalize(s: string): string { return s.charAt(0).toUpperCase() + s.slice(1); }
}
```

---

### T3.1–T3.5: Time-Based Workflow Cron

```typescript
// apps/api/src/modules/workflow/cron/workflow-scheduler.cron.ts

import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { PrismaService } from '../../core/database/prisma.service';
import { ConditionEvaluator } from '../services/condition-evaluator.service';
import { ActionExecutor } from '../services/action-executor.service';

@Injectable()
export class WorkflowSchedulerCron {
  private readonly logger = new Logger(WorkflowSchedulerCron.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly conditionEvaluator: ConditionEvaluator,
    private readonly actionExecutor: ActionExecutor,
  ) {}

  @Cron('*/15 * * * *') // Every 15 minutes
  async processTimeBasedWorkflows() {
    const workflows = await this.prisma.workflow.findMany({
      where: { triggerEvent: 'time_based', isActive: true },
    });

    for (const workflow of workflows) {
      try {
        await this.processTimeTrigger(workflow);
      } catch (err: any) {
        this.logger.error(`Time-based workflow ${workflow.name} failed: ${err.message}`);
      }
    }
  }

  private async processTimeTrigger(workflow: any) {
    const config = workflow.triggerConfig as any;
    if (!config) return;

    // Build query based on trigger config
    // Example: deals where stageChangedAt > 7 days ago (rotten deals)
    const where: any = { orgId: workflow.orgId, deletedAt: null };

    if (config.field && config.operator === 'older_than') {
      const threshold = new Date(Date.now() - config.value * this.unitToMs(config.unit));
      where[config.field] = { lt: threshold };
    }

    if (config.additionalFilters) {
      Object.assign(where, config.additionalFilters);
    }

    // Only open/active entities
    if (workflow.entityType === 'deal') where.status = 'OPEN';

    const model = this.getModel(workflow.entityType);
    const entities = await (this.prisma as any)[model].findMany({
      where,
      include: this.getIncludes(workflow.entityType),
      take: 100, // Batch limit
    });

    // Execute workflow for each matching entity
    for (const entity of entities) {
      // Check if already executed for this entity recently (debounce — 24h)
      const recentExecution = await this.prisma.workflowExecution.findFirst({
        where: {
          workflowId: workflow.id,
          entityId: entity.id,
          startedAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
        },
      });
      if (recentExecution) continue;

      // Evaluate conditions
      const conditionsMet = workflow.conditions
        ? this.conditionEvaluator.evaluate(workflow.conditions, entity, {})
        : true;

      if (!conditionsMet) continue;

      // Execute actions
      const execution = await this.prisma.workflowExecution.create({
        data: {
          workflowId: workflow.id,
          orgId: workflow.orgId,
          entityType: workflow.entityType,
          entityId: entity.id,
          triggerEvent: 'time_based',
          status: 'RUNNING',
        },
      });

      const actionResults = [];
      for (const action of (workflow.actions as any[]).sort((a, b) => a.order - b.order)) {
        try {
          const result = await this.actionExecutor.execute(action, entity, {}, workflow.orgId);
          actionResults.push({ type: action.type, status: 'success', result });
        } catch (err: any) {
          actionResults.push({ type: action.type, status: 'failed', error: err.message });
        }
      }

      await this.prisma.workflowExecution.update({
        where: { id: execution.id },
        data: { status: 'SUCCESS', actionsRun: actionResults, completedAt: new Date() },
      });
    }
  }

  private unitToMs(unit: string): number {
    return { minutes: 60000, hours: 3600000, days: 86400000, weeks: 604800000 }[unit] || 86400000;
  }

  private getModel(entityType: string): string {
    return { contact: 'contact', deal: 'deal', activity: 'activity', company: 'company' }[entityType] || 'contact';
  }

  private getIncludes(entityType: string): any {
    const includes: Record<string, any> = {
      contact: { company: true, owner: true },
      deal: { stage: true, pipeline: true, contact: true, owner: true },
      activity: { owner: true },
    };
    return includes[entityType] || {};
  }
}
```

---

### T4.2–T4.4: Workflow Builder Frontend Structure

```
apps/web/src/app/(dashboard)/settings/workflows/
├── page.tsx                            # Workflow list
├── [id]/
│   └── page.tsx                        # Workflow detail / edit
├── new/
│   └── page.tsx                        # Create workflow wizard
├── components/
│   ├── workflow-list.tsx               # DataTable: name, entity, event, active, runs, last run
│   ├── workflow-builder.tsx            # 3-step wizard: Trigger → Conditions → Actions
│   ├── trigger-selector.tsx            # Pick entity type + event
│   ├── condition-builder.tsx           # Nested AND/OR condition groups
│   ├── condition-row.tsx               # Single: field → operator → value
│   ├── action-list.tsx                 # Ordered action cards with drag-to-reorder
│   ├── action-config/
│   │   ├── send-email-action.tsx       # Template picker + recipient selector
│   │   ├── update-field-action.tsx     # Field picker + value input
│   │   ├── create-activity-action.tsx  # Activity type + title + due days
│   │   ├── assign-owner-action.tsx     # User picker or round-robin toggle
│   │   ├── add-tag-action.tsx          # Tag picker or create new
│   │   ├── move-stage-action.tsx       # Pipeline + stage selector
│   │   ├── send-notification-action.tsx # Title + body template
│   │   ├── webhook-action.tsx          # URL + headers + payload toggle
│   │   └── wait-action.tsx             # Delay: N minutes/hours/days
│   └── execution-log.tsx              # Timeline of workflow runs
└── hooks/
    ├── use-workflows.ts
    ├── use-workflow.ts
    └── use-executions.ts
```

#### Workflow Builder UI Layout

```
┌───────────────────────────────────────────────────────────────────┐
│  ← Workflows    New Workflow                    [Save] [Test Run] │
├───────────────────────────────────────────────────────────────────┤
│                                                                    │
│  Workflow Name: [Follow Up on Stale Deals____________]            │
│                                                                    │
│  ┌─ TRIGGER ────────────────────────────────────────────────────┐ │
│  │  When a  [Deal ▼]  is  [Stage Changed ▼]                    │ │
│  └──────────────────────────────────────────────────────────────┘ │
│                         ↓                                          │
│  ┌─ CONDITIONS ─────────────────────────────────────────────────┐ │
│  │  Match  [ALL ▼]  of the following:                           │ │
│  │                                                               │ │
│  │  [Stage Name ▼]  [equals ▼]     [Negotiation ▼]    [✕]      │ │
│  │  [Deal Value ▼]  [greater than ▼]  [₹100000___]    [✕]      │ │
│  │                                                               │ │
│  │  [+ Add Condition]   [+ Add Group (OR)]                      │ │
│  └──────────────────────────────────────────────────────────────┘ │
│                         ↓                                          │
│  ┌─ ACTIONS ────────────────────────────────────────────────────┐ │
│  │                                                               │ │
│  │  1. ✉️ Send Email                                             │ │
│  │     Template: [Negotiation Follow Up ▼]                      │ │
│  │     To: [Contact Email ▼]                                    │ │
│  │                                                               │ │
│  │  2. ☑️ Create Task                                             │ │
│  │     Title: "Call {{contact.firstName}} re: {{deal.title}}"   │ │
│  │     Due in: [3] days    Assign to: [Deal Owner ▼]           │ │
│  │                                                               │ │
│  │  3. 🔔 Send Notification                                     │ │
│  │     To: [Deal Owner ▼]                                       │ │
│  │     Title: "Deal {{deal.title}} moved to Negotiation"        │ │
│  │                                                               │ │
│  │  [+ Add Action]                                               │ │
│  └──────────────────────────────────────────────────────────────┘ │
│                                                                    │
└───────────────────────────────────────────────────────────────────┘
```

---

## 📦 Extraction Sources for This Sprint

| Task | Source Repo | What to Extract | License | Action |
|:--|:--|:--|:--|:--|
| Workflow engine architecture | Krayin CRM | `Automation/` package (config, listener, validator, helpers) | ✅ MIT | Port event listener + validator pattern |
| Trigger entity config | Krayin CRM | `workflows.php` (triggers: leads, activities, persons, quotes) | ✅ MIT | Extend with all ApnaStack entities |
| Condition validator | Krayin CRM | `Helpers/Validator.php` | ✅ MIT | Rewrite as ConditionEvaluator with more operators |
| Action executor pattern | Krayin CRM | `Helpers/Entity/*.php` (Lead, Activity, Person, Quote helpers) | ✅ MIT | Extend with 10 action types |
| Workflow DB model | Krayin CRM | `Workflow.php` (25 lines — simple but effective) | ✅ MIT | Enhance with execution tracking |
| Formula engine (study) | EspoCRM | `Core/Formula/` (202 files, parser + evaluator) | ⚠️ AGPL | **Study: expression eval patterns** |
| Automation rules | Chatwoot | `automation_rules` table, event triggers | ✅ MIT | Adapt trigger registry concept |

---

## 📝 Trigger Event Registry

| Entity | Event | When it Fires |
|:--|:--|:--|
| `contact` | `created` | New contact added |
| `contact` | `updated` | Contact field changed |
| `contact` | `deleted` | Contact soft-deleted |
| `deal` | `created` | New deal added |
| `deal` | `updated` | Deal field changed |
| `deal` | `stage_changed` | Deal moved to different stage |
| `deal` | `won` | Deal closed as won |
| `deal` | `lost` | Deal closed as lost |
| `activity` | `created` | Task/call/meeting created |
| `activity` | `completed` | Activity marked done |
| `email` | `received` | New email synced from IMAP |
| `email` | `sent` | Email sent from CRM |
| `*` | `time_based` | Cron: field older than N days |

---

## ✅ Sprint 07 Acceptance Criteria

| # | Criteria | How to Verify |
|:--|:--|:--|
| AC1 | Workflow triggers on entity event | Create contact → matching workflow fires, execution logged |
| AC2 | AND/OR conditions evaluated correctly | Workflow with nested AND+OR → only fires when conditions match |
| AC3 | `changed_to` operator works | Deal stage changed to "Negotiation" → workflow with `changed_to: Negotiation` triggers |
| AC4 | Send Email action delivers email | Workflow sends template email → email appears in recipient inbox |
| AC5 | Update Field action modifies entity | Workflow updates contactType to CUSTOMER → contact.contactType === CUSTOMER |
| AC6 | Create Activity action creates task | Workflow creates follow-up task → task visible in activity list with correct due date |
| AC7 | Round-robin assign distributes evenly | 4 new deals → assigned to 4 different users in rotation |
| AC8 | Time-based workflow fires on schedule | Deal in stage > 7 days → cron triggers workflow, email sent to owner |
| AC9 | Webhook action POSTs to URL | Workflow with webhook → external URL receives POST with entity data |
| AC10 | Wait/Delay action pauses execution | Workflow with 1-hour wait → remaining actions execute after delay |
| AC11 | Execution log records all details | Workflow runs → execution log shows trigger, conditions, actions, errors |
| AC12 | Tenant isolation: workflows scoped by org | Org A workflow doesn't fire for Org B events |

---

## 🔗 Module Structure After Sprint 07

```
apps/api/src/modules/
├── (Sprints 02–06 modules...)
├── workflow/
│   ├── workflow.module.ts
│   ├── workflow.controller.ts         # CRUD, toggle, duplicate
│   ├── workflow-engine.service.ts     # Core: event listener + orchestrator
│   ├── execution.controller.ts        # Execution logs
│   ├── services/
│   │   ├── condition-evaluator.service.ts
│   │   ├── action-executor.service.ts
│   │   └── trigger-registry.service.ts
│   ├── cron/
│   │   └── workflow-scheduler.cron.ts # Time-based trigger processor
│   ├── workers/
│   │   └── delayed-action.worker.ts   # BullMQ: process wait/delay actions
│   └── dto/
│       ├── create-workflow.dto.ts
│       └── workflow-query.dto.ts
├── shared/        (Sprint 01–03)
├── core/          (Sprint 01)
└── health/        (Sprint 01)
```

---

## 🔄 Retrospective Template

| Metric | Planned | Actual |
|:--|:--|:--|
| Duration | 14 days | |
| Lines Extracted | ~200 (Krayin Automation package patterns) | |
| Lines Written New | ~3500 | |
| Extraction Ratio | ~6% (workflow engine mostly new, Krayin pattern adapted) | |
| MIT Lines | ~200 (Krayin Automation structure) | |
| AGPL Lines | 0 (EspoCRM formula engine studied only) | |
| DB Migrations | 1 (Workflow, WorkflowExecution) | |
| API Endpoints | ~10 (workflows: 5, executions: 3, test-run: 1, triggers: 1) | |
| UI Pages | 3 (workflow list, builder wizard, execution log) | |
| Tests Written | ~15 (engine, conditions, each action type, time-based, isolation) | |

---

> **Next Sprint**: [Sprint_08_Reporting_Dashboard.md](Sprint_08_Reporting_Dashboard.md) — CRM dashboard, reports, charts, export  
> **Phase 1 Status**: 7 of 8 sprints complete → CRM MVP nearly finished!
