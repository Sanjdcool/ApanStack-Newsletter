# Extraction Protocol: E1 → E10

> **Purpose**: Universal 10-step transformation process for extracting code from source repositories into ApnaStack  
> **Applies To**: All MIT, Apache, LGPL code. AGPL code follows same process + LICENSE-DEBT tagging.

---

## Protocol Steps

### E1: Copy
Copy relevant source files into our project structure. Maintain original file paths as comments for traceability.

```typescript
// EXTRACTED FROM: chatwoot/app/models/contact.rb → adapted to TypeScript
// LICENSE: MIT | EXTRACTION DATE: 2026-XX-XX
```

### E2: Type-Safe
Add TypeScript types, interfaces, and Zod validation schemas to all extracted code.

```typescript
// Before (JavaScript/Ruby)
function createContact(data) { ... }

// After (TypeScript + Zod)
const CreateContactSchema = z.object({
  firstName: z.string().min(1).max(100),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  orgId: z.string().uuid(),
});
type CreateContactDto = z.infer<typeof CreateContactSchema>;
async function createContact(data: CreateContactDto): Promise<Contact> { ... }
```

### E3: Config
Replace all hardcoded values with environment variables or configuration objects.

```typescript
// Before
const REDIS_URL = 'redis://localhost:6379';

// After
const REDIS_URL = this.config.get<string>('REDIS_URL');
```

### E4: Tenant-Isolate
Add `orgId` to every service method, query, and endpoint. Enforce at middleware level.

```typescript
// Before
async findContacts(filters: any) {
  return this.prisma.contact.findMany({ where: filters });
}

// After
async findContacts(orgId: string, filters: any) {
  return this.prisma.contact.findMany({ where: { ...filters, orgId, deletedAt: null } });
}
```

### E5: ORM Migrate
Replace source database calls (ActiveRecord, Sequelize, raw SQL) with Prisma.

```typescript
// Before (ActiveRecord)
Contact.where(account_id: current_account.id).order(created_at: :desc)

// After (Prisma)
this.prisma.contact.findMany({
  where: { orgId, deletedAt: null },
  orderBy: { createdAt: 'desc' },
});
```

### E6: Auth Wrap
Replace source authentication with our JWT + RBAC middleware.

```typescript
// Before (source auth)
@UseGuards(SourceAuthGuard)

// After (our auth)
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN', 'MANAGER', 'AGENT')
```

### E7: Social Link
Add social profile fields to CRM entities where applicable.

```typescript
// Add to contact creation
identities: {
  create: socialData ? {
    channel: socialData.channel,
    externalId: socialData.externalId,
    displayName: socialData.displayName,
  } : undefined,
}
```

### E8: UI Restyle
Replace source component library with our design system.

```typescript
// Before (source UI)
<ChakraButton colorScheme="blue">Save</ChakraButton>

// After (our design system)
<Button variant="primary" size="md">Save</Button>
```

### E9: Test Adapt
Copy source tests, adapt assertions, add tenant isolation test.

```typescript
// Always add tenant isolation test
it('should not return contacts from another org', async () => {
  const orgA = await createOrg('Org A');
  const orgB = await createOrg('Org B');
  await createContact(orgA.id, { firstName: 'Alice' });
  
  const result = await service.findContacts(orgB.id, {});
  expect(result).toHaveLength(0); // Must not leak
});
```

### E10: Validate
End-to-end verification in our running application.

```
- [ ] Module loads without errors
- [ ] CRUD operations work
- [ ] Tenant isolation verified
- [ ] UI renders correctly with our design system
- [ ] All tests pass
- [ ] No console errors
```

---

## License-Specific Rules

| License | Extract? | Additional Steps |
|:--|:--|:--|
| ✅ MIT | Yes, freely | Standard E1–E10 |
| ✅ Apache 2.0 | Yes, freely | Include NOTICE file attribution |
| ✅ LGPL | Yes, for patterns | Don't ship as library; extract patterns only |
| ⚠️ AGPL | Yes, with tagging | Add `// LICENSE-DEBT` tag, plan rewrite per Phase 5 |
| ⚠️ FSL | Study only | Extract patterns, don't copy code |
| ❌ Proprietary | No | Study architecture patterns only |
