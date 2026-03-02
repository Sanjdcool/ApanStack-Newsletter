# Sprint 03: Contact & Company Management

> **Phase**: 1 — CRM MVP | **Duration**: 2 weeks (Days 29–42)  
> **Goal**: Full Contact & Company CRUD, search, import/export, tags, custom attributes, merge/dedup, activity log  
> **Status**: `NOT_STARTED`  
> **Prerequisites**: Sprint 02 completed (auth, RBAC, tenant isolation working)  
> **Key Extraction Sources**: Chatwoot (MIT — Contact model, JSONB custom_attributes, GIN trigram search, merge/dedup), Krayin CRM (MIT — Person/Organization, EAV attributes, DataGrid, import/export), Whatomate (AGPL — contact tags JSONB, metadata JSONB — study patterns only)

---

## 📋 Sprint Checklist

### Day 1–3: Contact & Company Prisma Models + API
- [ ] **T1.1** Create Contact, Company, and related Prisma models
- [ ] **T1.2** Create Contact CRUD service + controller (paginated list, get, create, update, soft delete)
- [ ] **T1.3** Create Company CRUD service + controller
- [ ] **T1.4** Add Contact ↔ Company relationship (many-to-one)
- [ ] **T1.5** Create ContactNote model and CRUD endpoint (notes/comments on contacts)
- [ ] **T1.6** Add phone number normalization (libphonenumber-js)
- [ ] **T1.7** Add email validation + domain auto-enrichment on Company

### Day 4–5: Custom Attributes & Tags
- [ ] **T2.1** Create CustomAttributeDefinition model (admin-configurable per entity type)
- [ ] **T2.2** Implement JSONB `customAttributes` storage on Contact and Company
- [ ] **T2.3** Create Custom Attribute CRUD API (admin only — define/edit/reorder/delete fields)
- [ ] **T2.4** Add validation engine for custom attributes (based on type + regex)
- [ ] **T2.5** Create Tag model and tagging system (polymorphic — works for contacts, companies, deals later)
- [ ] **T2.6** Add tag CRUD + bulk tag assignment/removal

### Day 6–7: Search, Filtering & Segmentation
- [ ] **T3.1** Add PostgreSQL GIN trigram index for fuzzy name/email/phone search
- [ ] **T3.2** Create FilterService — type-aware operators (contains, equals, gt, lt, between, in)
- [ ] **T3.3** Add compound filters (AND/OR logic with nested groups)
- [ ] **T3.4** Create SavedFilter model (user-saved filter presets)
- [ ] **T3.5** Add global search endpoint (search across contacts + companies in one query)
- [ ] **T3.6** Add pagination with cursor-based + offset-based support

### Day 8–9: Import/Export & Bulk Operations
- [ ] **T4.1** Create CSV import endpoint with field mapping UI data contract
- [ ] **T4.2** Create import job processor (BullMQ — handle 10K+ rows async)
- [ ] **T4.3** Add duplicate detection during import (match by email/phone)
- [ ] **T4.4** Create CSV/XLSX export endpoint with column selection
- [ ] **T4.5** Add bulk operations API (bulk delete, bulk tag, bulk assign owner, bulk update field)
- [ ] **T4.6** Create ImportLog model (track progress, errors, row count)

### Day 10–11: Contact Merge, Dedup & Activity Timeline
- [ ] **T5.1** Create merge contacts endpoint (primary + secondary → merge fields, notes, tags)
- [ ] **T5.2** Create duplicate detection service (fuzzy match on name + exact on email/phone)
- [ ] **T5.3** Create duplicate candidates API (list potential duplicates for review)
- [ ] **T5.4** Create ActivityLog model (polymorphic — tracks all changes on any entity)
- [ ] **T5.5** Add automatic activity logging on contact/company create/update/delete
- [ ] **T5.6** Add manual activity entries (call logged, meeting note, email sent)

### Day 12–14: Frontend — Contact List, Detail, Import
- [ ] **T6.1** Create Contact list page (DataTable with filters, search, bulk actions, column toggle)
- [ ] **T6.2** Create Contact detail page (overview, custom fields, notes, activity timeline, tags)
- [ ] **T6.3** Create Company list + detail pages
- [ ] **T6.4** Create contact/company create/edit drawer/modal
- [ ] **T6.5** Create import wizard UI (upload → map columns → preview → confirm)
- [ ] **T6.6** Create merge UI (side-by-side comparison → select primary values → merge)
- [ ] **T6.7** Create tag manager component (create, color-pick, assign inline)
- [ ] **T6.8** Write E2E tests (contact CRUD, search, import 100 rows, merge, tag)

---

## 🔧 Detailed Implementation Guide

### T1.1: Prisma Schema — Contact & Company Models

```prisma
// Add to packages/database/prisma/schema.prisma

model Contact {
  id              String    @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  orgId           String    @map("org_id") @db.Uuid
  
  // Core fields — inspired by Chatwoot Contact (250-line model) + Krayin Person
  firstName       String    @map("first_name") @db.VarChar(100)
  lastName        String?   @map("last_name") @db.VarChar(100)
  email           String?   @db.VarChar(320)
  phone           String?   @db.VarChar(20)         // E.164 normalized
  phoneSecondary  String?   @map("phone_secondary") @db.VarChar(20)
  jobTitle        String?   @map("job_title") @db.VarChar(255)
  
  // Company link — Krayin pattern: Person belongsTo Organization
  companyId       String?   @map("company_id") @db.Uuid
  
  // Address
  addressLine1    String?   @map("address_line_1") @db.VarChar(255)
  addressLine2    String?   @map("address_line_2") @db.VarChar(255)
  city            String?   @db.VarChar(100)
  state           String?   @db.VarChar(100)
  postalCode      String?   @map("postal_code") @db.VarChar(20)
  country         String?   @db.VarChar(2)          // ISO 3166-1 alpha-2
  
  // Social profiles (quick access — not full social account)
  linkedinUrl     String?   @map("linkedin_url") @db.VarChar(500)
  twitterHandle   String?   @map("twitter_handle") @db.VarChar(50)
  whatsappPhone   String?   @map("whatsapp_phone") @db.VarChar(20)
  
  // Flexible data — Chatwoot pattern: JSONB for extensibility
  customAttributes Json?    @map("custom_attributes") @db.JsonB  // Admin-defined fields
  
  // Classification
  contactType     ContactType @default(LEAD) @map("contact_type")
  source          String?   @db.VarChar(50)          // web_form, import, api, manual, social
  
  // Ownership
  ownerId         String?   @map("owner_id") @db.Uuid
  
  // Status
  isActive        Boolean   @default(true) @map("is_active")
  lastContactedAt DateTime? @map("last_contacted_at")
  
  // Timestamps + Soft delete
  createdAt       DateTime  @default(now()) @map("created_at")
  updatedAt       DateTime  @updatedAt @map("updated_at")
  deletedAt       DateTime? @map("deleted_at")       // Soft delete

  // Relations
  organization    Organization @relation(fields: [orgId], references: [id])
  company         Company?     @relation(fields: [companyId], references: [id])
  owner           User?        @relation("ContactOwner", fields: [ownerId], references: [id])
  notes           ContactNote[]
  tags            TagsOnContacts[]
  activityLogs    ActivityLog[] @relation("ContactActivities")

  // Indexes — Chatwoot pattern: GIN trigram for fuzzy search
  @@index([orgId])
  @@index([companyId])
  @@index([ownerId])
  @@index([orgId, email])
  @@index([orgId, phone])
  @@index([orgId, contactType])
  @@index([orgId, createdAt])
  @@index([orgId, lastContactedAt])
  @@map("contacts")
}

model Company {
  id              String    @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  orgId           String    @map("org_id") @db.Uuid
  
  name            String    @db.VarChar(255)
  domain          String?   @db.VarChar(255)        // Auto-extracted from contact emails
  industry        String?   @db.VarChar(100)
  size            CompanySize?
  website         String?   @db.VarChar(500)
  phone           String?   @db.VarChar(20)
  
  // Address
  addressLine1    String?   @map("address_line_1") @db.VarChar(255)
  city            String?   @db.VarChar(100)
  state           String?   @db.VarChar(100)
  country         String?   @db.VarChar(2)
  
  // Flexible data
  customAttributes Json?    @map("custom_attributes") @db.JsonB
  
  // Aggregates (denormalized for performance — Chatwoot pattern: contacts_count cache)
  contactsCount   Int       @default(0) @map("contacts_count")
  
  ownerId         String?   @map("owner_id") @db.Uuid
  
  createdAt       DateTime  @default(now()) @map("created_at")
  updatedAt       DateTime  @updatedAt @map("updated_at")
  deletedAt       DateTime? @map("deleted_at")

  // Relations
  organization    Organization @relation(fields: [orgId], references: [id])
  contacts        Contact[]
  owner           User?    @relation("CompanyOwner", fields: [ownerId], references: [id])
  tags            TagsOnCompanies[]
  activityLogs    ActivityLog[] @relation("CompanyActivities")

  @@index([orgId])
  @@index([orgId, domain])
  @@index([orgId, name])
  @@map("companies")
}

model ContactNote {
  id          String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  contactId   String   @map("contact_id") @db.Uuid
  authorId    String   @map("author_id") @db.Uuid
  content     String   @db.Text
  isPinned    Boolean  @default(false) @map("is_pinned")
  createdAt   DateTime @default(now()) @map("created_at")
  updatedAt   DateTime @updatedAt @map("updated_at")

  contact Contact @relation(fields: [contactId], references: [id], onDelete: Cascade)
  author  User    @relation(fields: [authorId], references: [id])

  @@index([contactId, createdAt])
  @@map("contact_notes")
}

// --- Tags (Polymorphic — Krayin pattern: universal tagging via junction tables) ---

model Tag {
  id        String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  orgId     String   @map("org_id") @db.Uuid
  name      String   @db.VarChar(50)
  color     String   @default("#6B7280") @db.VarChar(7) // Hex color
  createdAt DateTime @default(now()) @map("created_at")

  organization Organization @relation(fields: [orgId], references: [id])
  contacts     TagsOnContacts[]
  companies    TagsOnCompanies[]

  @@unique([orgId, name])
  @@map("tags")
}

model TagsOnContacts {
  contactId String @map("contact_id") @db.Uuid
  tagId     String @map("tag_id") @db.Uuid

  contact Contact @relation(fields: [contactId], references: [id], onDelete: Cascade)
  tag     Tag     @relation(fields: [tagId], references: [id], onDelete: Cascade)

  @@id([contactId, tagId])
  @@map("tags_on_contacts")
}

model TagsOnCompanies {
  companyId String @map("company_id") @db.Uuid
  tagId     String @map("tag_id") @db.Uuid

  company Company @relation(fields: [companyId], references: [id], onDelete: Cascade)
  tag     Tag     @relation(fields: [tagId], references: [id], onDelete: Cascade)

  @@id([companyId, tagId])
  @@map("tags_on_companies")
}

// --- Custom Attribute Definitions (Admin-configurable) ---
// Hybrid approach: Krayin's admin-defined fields + Chatwoot's JSONB storage
// Avoids EAV query complexity while keeping admin flexibility

model CustomAttributeDefinition {
  id            String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  orgId         String   @map("org_id") @db.Uuid
  entityType    String   @map("entity_type") @db.VarChar(50) // 'contact', 'company', 'deal'
  attributeKey  String   @map("attribute_key") @db.VarChar(50)
  displayName   String   @map("display_name") @db.VarChar(100)
  displayType   AttributeDisplayType @map("display_type")
  defaultValue  String?  @map("default_value") @db.VarChar(500)
  options       Json?    @db.JsonB   // For select/multiselect: [{value, label}]
  isRequired    Boolean  @default(false) @map("is_required")
  regexPattern  String?  @map("regex_pattern") @db.VarChar(255)
  sortOrder     Int      @default(0) @map("sort_order")
  createdAt     DateTime @default(now()) @map("created_at")

  organization Organization @relation(fields: [orgId], references: [id])

  @@unique([orgId, entityType, attributeKey])
  @@index([orgId, entityType])
  @@map("custom_attribute_definitions")
}

// --- Activity Log (Polymorphic timeline — tracks all entity changes) ---

model ActivityLog {
  id          String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  orgId       String   @map("org_id") @db.Uuid
  
  // What entity was affected
  entityType  String   @map("entity_type") @db.VarChar(50)  // 'contact', 'company', 'deal'
  entityId    String   @map("entity_id") @db.Uuid
  
  // What happened
  action      String   @db.VarChar(50) // 'created', 'updated', 'deleted', 'note_added', 'call_logged', 'email_sent', 'merged', 'tag_added', 'assigned'
  changes     Json?    @db.JsonB       // {field: {old: x, new: y}} for updates
  metadata    Json?    @db.JsonB       // Extra context (e.g., merge source ID, import batch ID)
  
  // Who did it
  userId      String?  @map("user_id") @db.Uuid  // null for system actions
  
  createdAt   DateTime @default(now()) @map("created_at")

  // Relations
  organization Organization @relation(fields: [orgId], references: [id])
  user         User?        @relation(fields: [userId], references: [id])
  
  // Polymorphic relations (optional — for Prisma compatibility)
  contact     Contact? @relation("ContactActivities", fields: [entityId], references: [id], map: "fk_activity_contact")
  company     Company? @relation("CompanyActivities", fields: [entityId], references: [id], map: "fk_activity_company")

  @@index([orgId, entityType, entityId])
  @@index([orgId, createdAt])
  @@map("activity_logs")
}

// --- Import Tracking ---

model ImportJob {
  id            String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  orgId         String   @map("org_id") @db.Uuid
  userId        String   @map("user_id") @db.Uuid
  entityType    String   @map("entity_type") @db.VarChar(50)
  fileName      String   @map("file_name") @db.VarChar(255)
  fileUrl       String   @map("file_url") @db.VarChar(500)
  fieldMapping  Json     @map("field_mapping") @db.JsonB  // {csvColumn: dbField}
  totalRows     Int      @default(0) @map("total_rows")
  processedRows Int      @default(0) @map("processed_rows")
  successCount  Int      @default(0) @map("success_count")
  errorCount    Int      @default(0) @map("error_count")
  errors        Json?    @db.JsonB     // [{row: n, field: x, error: y}]
  status        ImportStatus @default(PENDING)
  startedAt     DateTime? @map("started_at")
  completedAt   DateTime? @map("completed_at")
  createdAt     DateTime @default(now()) @map("created_at")

  organization Organization @relation(fields: [orgId], references: [id])
  user         User         @relation(fields: [userId], references: [id])

  @@index([orgId, status])
  @@map("import_jobs")
}

model SavedFilter {
  id          String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  orgId       String   @map("org_id") @db.Uuid
  userId      String   @map("user_id") @db.Uuid
  entityType  String   @map("entity_type") @db.VarChar(50)
  name        String   @db.VarChar(100)
  filters     Json     @db.JsonB    // [{field, operator, value, logic}]
  isDefault   Boolean  @default(false) @map("is_default")
  createdAt   DateTime @default(now()) @map("created_at")

  organization Organization @relation(fields: [orgId], references: [id])
  user         User         @relation(fields: [userId], references: [id])

  @@index([orgId, userId, entityType])
  @@map("saved_filters")
}

// --- Enums ---

enum ContactType {
  LEAD
  PROSPECT
  CUSTOMER
  PARTNER
  VENDOR
  OTHER

  @@map("contact_type")
}

enum CompanySize {
  SOLO        // 1
  SMALL       // 2-10
  MEDIUM      // 11-50
  LARGE       // 51-200
  ENTERPRISE  // 200+

  @@map("company_size")
}

enum AttributeDisplayType {
  TEXT
  TEXTAREA
  NUMBER
  DATE
  DATETIME
  SELECT
  MULTISELECT
  CHECKBOX
  URL
  EMAIL
  PHONE

  @@map("attribute_display_type")
}

enum ImportStatus {
  PENDING
  PROCESSING
  COMPLETED
  FAILED

  @@map("import_status")
}
```

#### PostgreSQL GIN Trigram Indexes (Migration)

```sql
-- Run as raw SQL migration after Prisma migrate
-- Enables fuzzy search: WHERE name % 'john' (trigram similarity)

CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE INDEX idx_contacts_name_trgm ON contacts 
  USING GIN ((first_name || ' ' || COALESCE(last_name, '')) gin_trgm_ops);

CREATE INDEX idx_contacts_email_trgm ON contacts 
  USING GIN (email gin_trgm_ops);

CREATE INDEX idx_contacts_phone_trgm ON contacts 
  USING GIN (phone gin_trgm_ops);

CREATE INDEX idx_companies_name_trgm ON companies 
  USING GIN (name gin_trgm_ops);
```

---

### T1.2: Contact Service

```typescript
// apps/api/src/modules/contact/contact.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../core/database/prisma.service';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { parsePhoneNumberFromString } from 'libphonenumber-js';

@Injectable()
export class ContactService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly events: EventEmitter2,
  ) {}

  async create(orgId: string, userId: string, data: CreateContactDto) {
    // Normalize phone
    const phone = data.phone ? this.normalizePhone(data.phone) : undefined;

    // Auto-link or create company from email domain
    let companyId = data.companyId;
    if (!companyId && data.email) {
      companyId = await this.autoLinkCompany(orgId, data.email);
    }

    const contact = await this.prisma.contact.create({
      data: {
        orgId,
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email?.toLowerCase(),
        phone,
        jobTitle: data.jobTitle,
        companyId,
        contactType: data.contactType || 'LEAD',
        source: data.source || 'manual',
        ownerId: data.ownerId || userId,
        customAttributes: data.customAttributes || {},
        linkedinUrl: data.linkedinUrl,
        twitterHandle: data.twitterHandle,
        whatsappPhone: data.whatsappPhone,
      },
      include: { company: true, owner: true },
    });

    // Update company contact count
    if (companyId) {
      await this.prisma.company.update({
        where: { id: companyId },
        data: { contactsCount: { increment: 1 } },
      });
    }

    // Emit event for activity logging + automation
    this.events.emit('contact.created', { contact, userId, orgId });

    return contact;
  }

  async findMany(orgId: string, query: ContactQueryDto) {
    const where: any = { orgId, deletedAt: null };

    // Text search (trigram similarity via raw query or ILIKE fallback)
    if (query.search) {
      where.OR = [
        { firstName: { contains: query.search, mode: 'insensitive' } },
        { lastName: { contains: query.search, mode: 'insensitive' } },
        { email: { contains: query.search, mode: 'insensitive' } },
        { phone: { contains: query.search } },
      ];
    }

    // Filters
    if (query.contactType) where.contactType = query.contactType;
    if (query.companyId) where.companyId = query.companyId;
    if (query.ownerId) where.ownerId = query.ownerId;
    if (query.tagIds?.length) {
      where.tags = { some: { tagId: { in: query.tagIds } } };
    }
    if (query.createdAfter) where.createdAt = { gte: new Date(query.createdAfter) };
    if (query.createdBefore) {
      where.createdAt = { ...where.createdAt, lte: new Date(query.createdBefore) };
    }

    const [data, total] = await Promise.all([
      this.prisma.contact.findMany({
        where,
        include: { company: true, owner: { select: { id: true, name: true } }, tags: { include: { tag: true } } },
        orderBy: { [query.sortBy || 'createdAt']: query.sortOrder || 'desc' },
        skip: query.offset || 0,
        take: query.limit || 25,
      }),
      this.prisma.contact.count({ where }),
    ]);

    return {
      data,
      meta: {
        total,
        page: Math.floor((query.offset || 0) / (query.limit || 25)) + 1,
        pageSize: query.limit || 25,
        totalPages: Math.ceil(total / (query.limit || 25)),
      },
    };
  }

  async findById(orgId: string, id: string) {
    const contact = await this.prisma.contact.findFirst({
      where: { id, orgId, deletedAt: null },
      include: {
        company: true,
        owner: { select: { id: true, name: true, email: true } },
        tags: { include: { tag: true } },
        notes: { orderBy: { createdAt: 'desc' }, take: 20, include: { author: { select: { id: true, name: true } } } },
      },
    });
    if (!contact) throw new NotFoundException('Contact not found');
    return contact;
  }

  async update(orgId: string, id: string, userId: string, data: UpdateContactDto) {
    const existing = await this.findById(orgId, id);

    // Track changes for activity log
    const changes = this.diffChanges(existing, data);

    const updated = await this.prisma.contact.update({
      where: { id },
      data: {
        ...data,
        phone: data.phone ? this.normalizePhone(data.phone) : undefined,
        email: data.email?.toLowerCase(),
      },
      include: { company: true, owner: true },
    });

    if (Object.keys(changes).length > 0) {
      this.events.emit('contact.updated', { contact: updated, changes, userId, orgId });
    }

    return updated;
  }

  async softDelete(orgId: string, id: string, userId: string) {
    await this.findById(orgId, id);
    await this.prisma.contact.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
    this.events.emit('contact.deleted', { contactId: id, userId, orgId });
  }

  // --- Merge (Chatwoot V2 API pattern) ---
  async merge(orgId: string, primaryId: string, secondaryId: string, userId: string) {
    const [primary, secondary] = await Promise.all([
      this.findById(orgId, primaryId),
      this.findById(orgId, secondaryId),
    ]);

    // Merge: fill empty fields on primary from secondary
    const mergeData: any = {};
    const fieldsToMerge = ['lastName', 'phone', 'jobTitle', 'linkedinUrl', 'twitterHandle', 'whatsappPhone',
      'addressLine1', 'city', 'state', 'country', 'postalCode'];
    for (const field of fieldsToMerge) {
      if (!primary[field] && secondary[field]) {
        mergeData[field] = secondary[field];
      }
    }

    // Merge custom attributes (secondary fills gaps)
    const mergedAttrs = { ...(secondary.customAttributes as any || {}), ...(primary.customAttributes as any || {}) };
    mergeData.customAttributes = mergedAttrs;

    await this.prisma.$transaction(async (tx) => {
      // Update primary with merged data
      await tx.contact.update({ where: { id: primaryId }, data: mergeData });

      // Move secondary's notes to primary
      await tx.contactNote.updateMany({
        where: { contactId: secondaryId },
        data: { contactId: primaryId },
      });

      // Move secondary's tags to primary (skip duplicates)
      const existingTagIds = primary.tags.map((t: any) => t.tagId);
      const newTags = secondary.tags.filter((t: any) => !existingTagIds.includes(t.tagId));
      for (const tag of newTags) {
        await tx.tagsOnContacts.create({ data: { contactId: primaryId, tagId: tag.tagId } });
      }

      // Soft-delete secondary
      await tx.contact.update({ where: { id: secondaryId }, data: { deletedAt: new Date() } });
    });

    this.events.emit('contact.merged', { primaryId, secondaryId, userId, orgId });
    return this.findById(orgId, primaryId);
  }

  // --- Duplicate Detection ---
  async findDuplicates(orgId: string, contactId?: string) {
    // Strategy: exact email match OR exact phone match OR fuzzy name similarity
    const candidates = await this.prisma.$queryRaw`
      SELECT c1.id AS contact_id, c2.id AS duplicate_id,
             c1.first_name || ' ' || COALESCE(c1.last_name, '') AS name1,
             c2.first_name || ' ' || COALESCE(c2.last_name, '') AS name2,
             CASE
               WHEN c1.email = c2.email AND c1.email IS NOT NULL THEN 'email'
               WHEN c1.phone = c2.phone AND c1.phone IS NOT NULL THEN 'phone'
               ELSE 'name'
             END AS match_type,
             CASE
               WHEN c1.email = c2.email THEN 1.0
               WHEN c1.phone = c2.phone THEN 0.95
               ELSE similarity(c1.first_name || ' ' || COALESCE(c1.last_name, ''),
                               c2.first_name || ' ' || COALESCE(c2.last_name, ''))
             END AS confidence
      FROM contacts c1
      JOIN contacts c2 ON c1.id < c2.id AND c1.org_id = c2.org_id
      WHERE c1.org_id = ${orgId}
        AND c1.deleted_at IS NULL AND c2.deleted_at IS NULL
        AND (
          (c1.email = c2.email AND c1.email IS NOT NULL)
          OR (c1.phone = c2.phone AND c1.phone IS NOT NULL)
          OR similarity(c1.first_name || ' ' || COALESCE(c1.last_name, ''),
                        c2.first_name || ' ' || COALESCE(c2.last_name, '')) > 0.6
        )
      ${contactId ? Prisma.sql`AND (c1.id = ${contactId} OR c2.id = ${contactId})` : Prisma.empty}
      ORDER BY confidence DESC
      LIMIT 50
    `;

    return candidates;
  }

  // --- Helpers ---
  private normalizePhone(phone: string): string {
    const parsed = parsePhoneNumberFromString(phone, 'IN'); // Default to India
    return parsed?.format('E.164') || phone;
  }

  private async autoLinkCompany(orgId: string, email: string): Promise<string | undefined> {
    const domain = email.split('@')[1];
    if (!domain || ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com'].includes(domain)) return undefined;

    const company = await this.prisma.company.findFirst({ where: { orgId, domain } });
    return company?.id;
  }

  private diffChanges(existing: any, updates: any): Record<string, { old: any; new: any }> {
    const changes: Record<string, { old: any; new: any }> = {};
    for (const [key, value] of Object.entries(updates)) {
      if (value !== undefined && existing[key] !== value) {
        changes[key] = { old: existing[key], new: value };
      }
    }
    return changes;
  }
}
```

---

### T2.3: Custom Attribute Validation Engine

```typescript
// apps/api/src/modules/contact/services/custom-attribute.service.ts

import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma.service';

@Injectable()
export class CustomAttributeService {
  constructor(private readonly prisma: PrismaService) {}

  // Validate custom attributes against definitions
  async validate(orgId: string, entityType: string, attributes: Record<string, any>): Promise<void> {
    const definitions = await this.prisma.customAttributeDefinition.findMany({
      where: { orgId, entityType },
    });

    const errors: string[] = [];
    const defMap = new Map(definitions.map((d) => [d.attributeKey, d]));

    // Check required fields
    for (const def of definitions) {
      if (def.isRequired && (attributes[def.attributeKey] === undefined || attributes[def.attributeKey] === null)) {
        errors.push(`${def.displayName} is required`);
      }
    }

    // Validate types
    for (const [key, value] of Object.entries(attributes)) {
      const def = defMap.get(key);
      if (!def) continue; // Ignore unknown attributes

      switch (def.displayType) {
        case 'NUMBER':
          if (typeof value !== 'number') errors.push(`${def.displayName} must be a number`);
          break;
        case 'DATE':
        case 'DATETIME':
          if (isNaN(Date.parse(String(value)))) errors.push(`${def.displayName} must be a valid date`);
          break;
        case 'EMAIL':
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value))) errors.push(`${def.displayName} must be a valid email`);
          break;
        case 'URL':
          try { new URL(String(value)); } catch { errors.push(`${def.displayName} must be a valid URL`); }
          break;
        case 'SELECT':
          const opts = (def.options as any[]) || [];
          if (!opts.find((o) => o.value === value)) errors.push(`${def.displayName}: invalid option`);
          break;
        case 'CHECKBOX':
          if (typeof value !== 'boolean') errors.push(`${def.displayName} must be true/false`);
          break;
      }

      // Regex validation
      if (def.regexPattern && value) {
        const regex = new RegExp(def.regexPattern);
        if (!regex.test(String(value))) errors.push(`${def.displayName}: invalid format`);
      }
    }

    if (errors.length > 0) throw new BadRequestException({ message: 'Validation failed', errors });
  }
}
```

---

### T3.2: FilterService — Type-Aware Query Builder

```typescript
// apps/api/src/modules/shared/services/filter.service.ts
// Inspired by Chatwoot's FilterService + Krayin's DataGrid filtering

export interface FilterCondition {
  field: string;
  operator: 'eq' | 'neq' | 'contains' | 'not_contains' | 'starts_with' | 'gt' | 'gte' | 'lt' | 'lte' | 'between' | 'in' | 'not_in' | 'is_null' | 'is_not_null';
  value: any;
}

export interface FilterGroup {
  logic: 'AND' | 'OR';
  conditions: (FilterCondition | FilterGroup)[];
}

export class FilterService {
  buildPrismaWhere(filterGroup: FilterGroup): any {
    const logicKey = filterGroup.logic === 'AND' ? 'AND' : 'OR';
    
    return {
      [logicKey]: filterGroup.conditions.map((condition) => {
        if ('logic' in condition) {
          return this.buildPrismaWhere(condition as FilterGroup); // Nested group
        }
        return this.buildCondition(condition as FilterCondition);
      }),
    };
  }

  private buildCondition(condition: FilterCondition): any {
    const { field, operator, value } = condition;

    // Handle custom attribute fields (stored in JSONB)
    if (field.startsWith('custom.')) {
      const attrKey = field.replace('custom.', '');
      return this.buildJsonbCondition(attrKey, operator, value);
    }

    switch (operator) {
      case 'eq': return { [field]: value };
      case 'neq': return { [field]: { not: value } };
      case 'contains': return { [field]: { contains: value, mode: 'insensitive' } };
      case 'not_contains': return { NOT: { [field]: { contains: value, mode: 'insensitive' } } };
      case 'starts_with': return { [field]: { startsWith: value, mode: 'insensitive' } };
      case 'gt': return { [field]: { gt: value } };
      case 'gte': return { [field]: { gte: value } };
      case 'lt': return { [field]: { lt: value } };
      case 'lte': return { [field]: { lte: value } };
      case 'between': return { [field]: { gte: value[0], lte: value[1] } };
      case 'in': return { [field]: { in: value } };
      case 'not_in': return { [field]: { notIn: value } };
      case 'is_null': return { [field]: null };
      case 'is_not_null': return { [field]: { not: null } };
      default: return {};
    }
  }

  private buildJsonbCondition(key: string, operator: string, value: any): any {
    // Prisma JSONB path filtering
    return {
      customAttributes: {
        path: [key],
        ...(operator === 'eq' ? { equals: value } :
            operator === 'contains' ? { string_contains: value } :
            { equals: value }),
      },
    };
  }
}
```

---

### T4.1–T4.3: Import Service (CSV with Dedup)

```typescript
// apps/api/src/modules/contact/services/import.service.ts

import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { PrismaService } from '../../core/database/prisma.service';

@Injectable()
export class ImportService {
  constructor(
    private readonly prisma: PrismaService,
    @InjectQueue('imports') private importQueue: Queue,
  ) {}

  async createImportJob(orgId: string, userId: string, data: {
    fileName: string;
    fileUrl: string;
    fieldMapping: Record<string, string>;
    totalRows: number;
    duplicateHandling: 'skip' | 'update' | 'create_new';
  }) {
    const job = await this.prisma.importJob.create({
      data: {
        orgId,
        userId,
        entityType: 'contact',
        fileName: data.fileName,
        fileUrl: data.fileUrl,
        fieldMapping: data.fieldMapping,
        totalRows: data.totalRows,
        status: 'PENDING',
      },
    });

    // Queue async processing
    await this.importQueue.add('process-import', {
      importJobId: job.id,
      orgId,
      userId,
      duplicateHandling: data.duplicateHandling,
    });

    return job;
  }
}

// --- BullMQ Worker ---
// apps/api/src/modules/contact/workers/import.worker.ts

import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { parse } from 'csv-parse';
import { Readable } from 'stream';

@Processor('imports')
export class ImportWorker extends WorkerHost {
  async process(job: Job) {
    const { importJobId, orgId, duplicateHandling } = job.data;

    // Mark as processing
    await this.prisma.importJob.update({
      where: { id: importJobId },
      data: { status: 'PROCESSING', startedAt: new Date() },
    });

    const importJob = await this.prisma.importJob.findUnique({ where: { id: importJobId } });
    const fieldMapping = importJob.fieldMapping as Record<string, string>;

    // Stream CSV and process in batches of 100
    const batchSize = 100;
    let batch: any[] = [];
    let processed = 0;
    let success = 0;
    let errorCount = 0;
    const errors: any[] = [];

    // Process each row
    const processRow = async (row: Record<string, string>, rowNum: number) => {
      try {
        const contactData: any = {};
        for (const [csvCol, dbField] of Object.entries(fieldMapping)) {
          if (row[csvCol] !== undefined) contactData[dbField] = row[csvCol];
        }

        // Duplicate check
        if (duplicateHandling !== 'create_new' && (contactData.email || contactData.phone)) {
          const existing = await this.prisma.contact.findFirst({
            where: {
              orgId,
              deletedAt: null,
              OR: [
                contactData.email ? { email: contactData.email.toLowerCase() } : undefined,
                contactData.phone ? { phone: contactData.phone } : undefined,
              ].filter(Boolean),
            },
          });

          if (existing && duplicateHandling === 'skip') return 'skipped';
          if (existing && duplicateHandling === 'update') {
            await this.prisma.contact.update({ where: { id: existing.id }, data: contactData });
            return 'updated';
          }
        }

        await this.prisma.contact.create({ data: { orgId, ...contactData, source: 'import' } });
        return 'created';
      } catch (err: any) {
        errors.push({ row: rowNum, error: err.message });
        return 'error';
      }
    };

    // Update progress periodically
    // ... (streaming CSV parse + batch processing logic)

    await this.prisma.importJob.update({
      where: { id: importJobId },
      data: {
        status: errorCount > 0 && success === 0 ? 'FAILED' : 'COMPLETED',
        processedRows: processed,
        successCount: success,
        errorCount,
        errors: errors.length > 0 ? errors : undefined,
        completedAt: new Date(),
      },
    });
  }
}
```

---

### T6.1–T6.2: Frontend — Contact List & Detail Page Structure

```
apps/web/src/app/(dashboard)/contacts/
├── page.tsx                     # Contact list with DataTable
├── [id]/
│   └── page.tsx                 # Contact detail view
├── import/
│   └── page.tsx                 # Import wizard
├── components/
│   ├── contact-table.tsx        # DataTable with filters, search, bulk actions
│   ├── contact-form.tsx         # Create/edit form (drawer)
│   ├── contact-detail-header.tsx # Name, type badge, actions dropdown
│   ├── contact-overview.tsx     # Core fields + custom attributes display
│   ├── contact-notes.tsx        # Notes list + add note form
│   ├── contact-timeline.tsx     # Activity log timeline
│   ├── contact-tags.tsx         # Tag pills with add/remove
│   ├── merge-dialog.tsx         # Side-by-side comparison for merge
│   └── import-wizard.tsx        # Upload → Map → Preview → Import steps
└── hooks/
    ├── use-contacts.ts          # React Query hook for contact list
    ├── use-contact.ts           # Single contact query
    └── use-import.ts            # Import job polling

apps/web/src/app/(dashboard)/companies/
├── page.tsx
├── [id]/
│   └── page.tsx
└── components/
    ├── company-table.tsx
    ├── company-form.tsx
    └── company-contacts-list.tsx # Contacts belonging to this company
```

#### Contact Detail Page Layout

```
┌────────────────────────────────────────────────────────────────┐
│  ← Back   John Smith   [LEAD badge]   [★ Star]  [⋮ Actions]  │
│           Acme Corp · CTO                                      │
│           [Tag: VIP] [Tag: Enterprise]  [+ Add Tag]           │
├────────────────┬───────────────────────────────────────────────┤
│  SIDEBAR       │  MAIN CONTENT (Tabs)                          │
│                │                                                │
│  📧 john@acme  │  [Overview] [Notes] [Activity] [Deals] [Emails]│
│  📱 +91 98...  │                                                │
│  🔗 linkedin   │  ┌ Overview ─────────────────────────────────┐│
│  🏢 Acme Corp  │  │ Core Fields          Custom Fields        ││
│  📍 Mumbai, IN │  │ First Name: John     Industry: SaaS       ││
│  👤 Owner: Ram │  │ Last Name: Smith     Revenue: ₹50L        ││
│                │  │ Type: Lead           Referrer: Amit        ││
│  Created:      │  │ Source: Web Form                           ││
│  14 Feb 2026   │  └───────────────────────────────────────────┘│
│                │                                                │
│  Last contact: │  ┌ Notes ────────────────────────────────────┐│
│  2 days ago    │  │ [📌] Had a great call, interested in pro  ││
│                │  │ — Ram, 12 Feb 2026                        ││
│                │  │                                            ││
│                │  │ Initial inquiry from website contact form  ││
│                │  │ — System, 10 Feb 2026                     ││
│                │  │                                            ││
│                │  │ [Add Note...]                              ││
│                │  └───────────────────────────────────────────┘│
└────────────────┴───────────────────────────────────────────────┘
```

---

## 📦 Extraction Sources for This Sprint

| Task | Source Repo | What to Extract | License | Action |
|:--|:--|:--|:--|:--|
| Contact model + JSONB attrs | Chatwoot | `Contact` (250 lines), `custom_attributes` JSONB, `Company` | ✅ MIT | Adapt schema to Prisma |
| GIN trigram search | Chatwoot | Fuzzy search indexes on name/email/phone | ✅ MIT | Port SQL to migration |
| Contact merge/dedup | Chatwoot | V2 API merge logic | ✅ MIT | Adapt pattern |
| Person/Organization models | Krayin CRM | `Person.php`, `Organization.php`, relationships | ✅ MIT | Study schema, port to Prisma |
| Custom attribute system | Krayin CRM | `Attribute/` package (21 files), EAV pattern | ✅ MIT | Hybrid: admin UI + JSONB storage |
| Import/Export | Krayin CRM | `DataTransfer/` (37 files), field mapping, jobs | ✅ MIT | Port pattern to BullMQ |
| DataGrid filtering | Krayin CRM | `DataGrid.php` (583 lines), filter/sort/page | ✅ MIT | Port concept to TanStack Table |
| Tags system | Krayin CRM | `Tag/` (8 files), polymorphic tagging | ✅ MIT | Adapt to junction tables |
| Contact tags JSONB | Whatomate | `Contact.Tags` array, `Metadata` JSONB | ⚠️ AGPL | **Study pattern only** |
| FilterService | Chatwoot | Query across custom attributes with operators | ✅ MIT | Reimplement for Prisma |

---

## ✅ Sprint 03 Acceptance Criteria

| # | Criteria | How to Verify |
|:--|:--|:--|
| AC1 | Contact CRUD works with all fields | POST/GET/PATCH/DELETE `/contacts` returns correct data |
| AC2 | Company CRUD works with contact count | Company `contactsCount` updates on contact link/unlink |
| AC3 | Custom attributes save and validate | Create text/number/select attrs → values validated on contact save |
| AC4 | Tags assignable to contacts and companies | POST `/contacts/:id/tags` → tag appears on contact |
| AC5 | Search returns fuzzy matches | Search "jon" matches "John", "Jonathan", "Jon" |
| AC6 | Saved filters persist and load | Create filter → reload page → filter available |
| AC7 | CSV import processes 1000 rows | Upload CSV → async job → `importJob.status` === COMPLETED |
| AC8 | Duplicate detection finds matches | Two contacts with same email → API returns them as candidates |
| AC9 | Merge combines contacts correctly | Merge A+B → A has combined data, B is soft-deleted |
| AC10 | Activity log records all changes | Update contact → activity_logs has entry with `changes` diff |
| AC11 | Tenant isolation enforced | Org A contacts invisible to Org B (existing Sprint 02 tests still pass) |
| AC12 | Contact list page renders with pagination, sort, filter | UI loads, pagination works, column sort works |

---

## 🔗 Module Structure After Sprint 03

```
apps/api/src/modules/
├── auth/         (Sprint 02)
├── organization/ (Sprint 02)
├── user/         (Sprint 02)
├── team/         (Sprint 02)
├── contact/
│   ├── contact.module.ts
│   ├── contact.controller.ts
│   ├── contact.service.ts
│   ├── contact-note.controller.ts
│   ├── contact-note.service.ts
│   ├── services/
│   │   ├── custom-attribute.service.ts
│   │   ├── import.service.ts
│   │   └── duplicate.service.ts
│   ├── workers/
│   │   └── import.worker.ts
│   ├── dto/
│   │   ├── create-contact.dto.ts
│   │   ├── update-contact.dto.ts
│   │   ├── contact-query.dto.ts
│   │   └── import.dto.ts
│   └── listeners/
│       └── contact-activity.listener.ts   # Logs all contact events
├── company/
│   ├── company.module.ts
│   ├── company.controller.ts
│   └── company.service.ts
├── tag/
│   ├── tag.module.ts
│   ├── tag.controller.ts
│   └── tag.service.ts
├── shared/
│   ├── services/
│   │   ├── filter.service.ts              # Reusable query builder
│   │   └── export.service.ts              # CSV/XLSX export
│   └── (from Sprint 01–02)
├── core/  (Sprint 01)
└── health/ (Sprint 01)
```

---

## 🔄 Retrospective Template

| Metric | Planned | Actual |
|:--|:--|:--|
| Duration | 14 days | |
| Lines Extracted | ~300 (schema patterns, filter logic) | |
| Lines Written New | ~4000 | |
| Extraction Ratio | ~7% (CRM entities are mostly new) | |
| MIT Lines | ~300 (Chatwoot contacts + Krayin patterns) | |
| AGPL Lines | 0 (studied Whatomate, didn't copy) | |
| DB Migrations | 1 (Contact, Company, Note, Tag, CustomAttr, ActivityLog, ImportJob, SavedFilter) | |
| API Endpoints | ~25 (contacts: 8, companies: 5, notes: 3, tags: 4, import: 3, filters: 2) | |
| UI Pages | 5 (contact list, detail, company list, detail, import wizard) | |
| Tests Written | ~25 (CRUD, search, import, merge, dedup, filters) | |

---

> **Next Sprint**: [Sprint_04_Pipeline_Deals.md](Sprint_04_Pipeline_Deals.md) — Sales pipeline with Kanban, deal stages, deal CRUD, rotten days tracking, revenue forecasting
