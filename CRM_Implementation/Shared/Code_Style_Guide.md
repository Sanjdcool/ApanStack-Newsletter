# ApnaStack Code Style Guide

> **Purpose**: Consistent coding standards across all modules  
> **Stack**: NestJS (backend) + React 19 + Vite (frontend) + Prisma (ORM) + TypeScript

---

## Naming Conventions

### Files & Directories

| Type | Convention | Example |
|:--|:--|:--|
| NestJS Module | `kebab-case.module.ts` | `contacts.module.ts` |
| NestJS Controller | `kebab-case.controller.ts` | `contacts.controller.ts` |
| NestJS Service | `kebab-case.service.ts` | `contacts.service.ts` |
| DTO | `kebab-case.dto.ts` | `create-contact.dto.ts` |
| React Component | `PascalCase.tsx` | `ContactCard.tsx` |
| React Hook | `use-kebab-case.ts` | `use-contacts.ts` |
| Utility | `kebab-case.ts` | `date-utils.ts` |
| Test | `*.spec.ts` (unit), `*.e2e-spec.ts` (E2E) | `contacts.service.spec.ts` |
| Prisma Model | `PascalCase` (singular) | `Contact`, `Deal`, `Activity` |
| DB Table | `snake_case` (plural) via `@@map` | `contacts`, `deals`, `activities` |
| DB Column | `snake_case` via `@map` | `first_name`, `org_id`, `created_at` |

### Variables & Functions

| Type | Convention | Example |
|:--|:--|:--|
| Variable | `camelCase` | `contactList`, `totalDeals` |
| Constant | `UPPER_SNAKE_CASE` | `MAX_RETRY_ATTEMPTS`, `DEFAULT_PAGE_SIZE` |
| Function | `camelCase` (verb-first) | `createContact()`, `findByEmail()` |
| Class | `PascalCase` | `ContactsService`, `DealPipeline` |
| Interface | `PascalCase` (no I-prefix) | `ContactFilters`, `PaginatedResult` |
| Enum | `PascalCase` (values: `UPPER_SNAKE_CASE`) | `ContactType.LEAD`, `Channel.WHATSAPP` |
| Type alias | `PascalCase` | `CreateContactDto` |

---

## Code Patterns

### Service Methods — Always Include `orgId`

```typescript
// ✅ Correct
async findContacts(orgId: string, filters: ContactFilters): Promise<PaginatedResult<Contact>> { ... }

// ❌ Wrong — missing orgId
async findContacts(filters: ContactFilters): Promise<Contact[]> { ... }
```

### Error Handling

```typescript
// Use NestJS exceptions (not generic Error)
throw new NotFoundException('Contact not found');
throw new ForbiddenException('Insufficient permissions');
throw new BadRequestException('Invalid email format');
```

### Pagination — Consistent Shape

```typescript
interface PaginatedResult<T> {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
  };
}
```

### Soft Delete — Default Pattern

```typescript
// Always filter deleted records
where: { orgId, deletedAt: null }

// Soft delete (never hard delete user-facing data)
await this.prisma.contact.update({ where: { id }, data: { deletedAt: new Date() } });
```

---

## Linting & Formatting

| Tool | Config | Notes |
|:--|:--|:--|
| ESLint | `@typescript-eslint/recommended` | + NestJS plugin for backend |
| Prettier | 2-space indent, single quotes, trailing commas | Applied on save |
| Husky | Pre-commit: `lint-staged` | Runs ESLint + Prettier on staged files |

---

## Git Conventions

### Branch Naming
```
feature/sprint-XX-description    (e.g., feature/sprint-03-contacts-crud)
fix/sprint-XX-description        (e.g., fix/sprint-03-import-csv)
chore/description                (e.g., chore/update-dependencies)
```

### Commit Messages
```
feat(contacts): add CSV import with deduplication
fix(deals): correct pipeline stage order on drag
chore(deps): update prisma to 5.x
refactor(inbox): extract message list component
test(contacts): add tenant isolation tests
```
