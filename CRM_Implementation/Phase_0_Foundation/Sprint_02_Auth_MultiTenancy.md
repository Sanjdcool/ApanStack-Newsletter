# Sprint 02: Authentication, Multi-Tenancy & RBAC

> **Phase**: 0 — Foundation | **Duration**: 2 weeks (Days 15–28)  
> **Goal**: Complete auth system, tenant isolation, role-based access, onboarding flow  
> **Status**: `NOT_STARTED`  
> **Prerequisites**: Sprint 01 completed (monorepo, DB, NestJS, Vite running)  
> **Key Extraction Sources**: Chatwoot (MIT — RBAC/Pundit policies), Whatomate (AGPL — JWT refresh/SSO patterns, study only)

---

## 📋 Sprint Checklist

### Day 1–3: Authentication Backend
- [ ] **T1.1** Install & configure NextAuth.js in `apps/web`
- [ ] **T1.2** Implement credentials provider (email + password login)
- [ ] **T1.3** Implement Google OAuth provider
- [ ] **T1.4** Create JWT token service (access + refresh tokens)
- [ ] **T1.5** Create password hashing service (argon2)
- [ ] **T1.6** Add email verification flow (send link → verify → activate)
- [ ] **T1.7** Add password reset flow (request → email → reset)
- [ ] **T1.8** Create auth-related Prisma models (Session, VerificationToken, RefreshToken)

### Day 4–5: Multi-Tenant Context Middleware
- [ ] **T2.1** Create `TenantMiddleware` — extract `orgId` from JWT/header, set on request
- [ ] **T2.2** Create `TenantService` — Prisma middleware that auto-injects `orgId` into queries
- [ ] **T2.3** Create PostgreSQL RLS policies for `organization_users`
- [ ] **T2.4** Create `@CurrentOrg()` decorator for controllers
- [ ] **T2.5** Create `@CurrentUser()` decorator for controllers
- [ ] **T2.6** Write tenant isolation tests (Tenant A cannot see Tenant B data)

### Day 6–7: RBAC System
- [ ] **T3.1** Create `Permission` enum and permission matrix
- [ ] **T3.2** Create `RolesGuard` NestJS guard
- [ ] **T3.3** Create `@Roles()` decorator for controller methods
- [ ] **T3.4** Create `@Permissions()` decorator for fine-grained access
- [ ] **T3.5** Implement permission checking service
- [ ] **T3.6** Add RBAC to health endpoint (public) and future org endpoints (protected)

### Day 8–9: Organization & User Management APIs
- [ ] **T4.1** Create Organization CRUD endpoints
- [ ] **T4.2** Create User profile endpoints (get/update profile, change password)
- [ ] **T4.3** Create User invitation system (invite by email → accept → join org)
- [ ] **T4.4** Create Team management endpoints (CRUD + member assignment)
- [ ] **T4.5** Create org-level settings endpoint (timezone, currency, date format)
- [ ] **T4.6** Add user avatar upload (MinIO/S3)

### Day 10–11: Frontend Auth & Onboarding UI
- [ ] **T5.1** Create login page (email/password + Google OAuth button)
- [ ] **T5.2** Create registration page (name, email, password, org name)
- [ ] **T5.3** Create onboarding wizard (3 steps: org setup → invite team → connect channel)
- [ ] **T5.4** Create org switcher in sidebar (for users in multiple orgs)
- [ ] **T5.5** Create user profile/settings page
- [ ] **T5.6** Create team management page (invite, remove, change role)
- [ ] **T5.7** Implement protected routes (redirect to login if unauthenticated)

### Day 12–14: Testing & Security Hardening
- [ ] **T6.1** Write auth E2E tests (register → verify → login → access protected route)
- [ ] **T6.2** Write RBAC unit tests (each role × each permission)
- [ ] **T6.3** Write tenant isolation integration tests
- [ ] **T6.4** Add rate limiting to auth endpoints (login: 5/min, register: 3/min)
- [ ] **T6.5** Add CSRF protection
- [ ] **T6.6** Add secure cookie configuration (httpOnly, sameSite, secure)
- [ ] **T6.7** Security audit: check for auth bypass, JWT leaks, session fixation

---

## 🔧 Detailed Implementation Guide

### T1.1–T1.8: Authentication Backend

#### Prisma Schema Additions

```prisma
// Add to packages/database/prisma/schema.prisma

model Session {
  id           String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  userId       String   @map("user_id") @db.Uuid
  token        String   @unique @db.VarChar(500)
  expiresAt    DateTime @map("expires_at")
  ipAddress    String?  @map("ip_address") @db.VarChar(45)
  userAgent    String?  @map("user_agent") @db.Text
  createdAt    DateTime @default(now()) @map("created_at")

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@index([expiresAt])
  @@map("sessions")
}

model RefreshToken {
  id          String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  userId      String   @map("user_id") @db.Uuid
  tokenHash   String   @unique @map("token_hash") @db.VarChar(128)
  family      String   @db.Uuid  // Token rotation family
  expiresAt   DateTime @map("expires_at")
  revokedAt   DateTime? @map("revoked_at")
  replacedBy  String?  @map("replaced_by") @db.Uuid
  ipAddress   String?  @map("ip_address") @db.VarChar(45)
  createdAt   DateTime @default(now()) @map("created_at")

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@index([family])
  @@map("refresh_tokens")
}

model VerificationToken {
  id         String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  userId     String   @map("user_id") @db.Uuid
  token      String   @unique @db.VarChar(128)
  type       TokenType
  expiresAt  DateTime @map("expires_at")
  usedAt     DateTime? @map("used_at")
  createdAt  DateTime @default(now()) @map("created_at")

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([token])
  @@map("verification_tokens")
}

model Invitation {
  id        String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  orgId     String   @map("org_id") @db.Uuid
  email     String   @db.VarChar(320)
  role      Role     @default(MEMBER)
  token     String   @unique @db.VarChar(128)
  invitedBy String   @map("invited_by") @db.Uuid
  expiresAt DateTime @map("expires_at")
  acceptedAt DateTime? @map("accepted_at")
  createdAt DateTime @default(now()) @map("created_at")

  organization Organization @relation(fields: [orgId], references: [id], onDelete: Cascade)

  @@unique([orgId, email])
  @@index([token])
  @@map("invitations")
}

model Team {
  id          String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  orgId       String   @map("org_id") @db.Uuid
  name        String   @db.VarChar(100)
  description String?  @db.Text
  isActive    Boolean  @default(true) @map("is_active")
  createdAt   DateTime @default(now()) @map("created_at")
  updatedAt   DateTime @updatedAt @map("updated_at")

  organization Organization @relation(fields: [orgId], references: [id], onDelete: Cascade)
  members      TeamMember[]

  @@index([orgId])
  @@map("teams")
}

model TeamMember {
  id        String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  teamId    String   @map("team_id") @db.Uuid
  userId    String   @map("user_id") @db.Uuid
  role      TeamRole @default(MEMBER)
  joinedAt  DateTime @default(now()) @map("joined_at")

  team Team @relation(fields: [teamId], references: [id], onDelete: Cascade)
  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([teamId, userId])
  @@map("team_members")
}

enum TokenType {
  EMAIL_VERIFICATION
  PASSWORD_RESET

  @@map("token_type")
}

enum TeamRole {
  LEAD
  MEMBER

  @@map("team_role")
}

// Update User model — add relations:
// sessions      Session[]
// refreshTokens RefreshToken[]
// verificationTokens VerificationToken[]
// teamMemberships    TeamMember[]

// Update Organization model — add relations:
// invitations   Invitation[]
// teams         Team[]
```

#### JWT Token Service

```typescript
// apps/api/src/modules/auth/services/token.service.ts
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../../core/database/prisma.service';
import { createHash, randomBytes } from 'crypto';

export interface JwtPayload {
  sub: string;       // userId
  email: string;
  orgId: string;     // current org context
  role: string;      // role in current org
  type: 'access' | 'refresh';
}

@Injectable()
export class TokenService {
  constructor(
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    private readonly prisma: PrismaService,
  ) {}

  async generateTokenPair(userId: string, orgId: string, role: string, email: string) {
    const accessToken = this.jwt.sign(
      { sub: userId, email, orgId, role, type: 'access' },
      { expiresIn: this.config.get('JWT_EXPIRY', '15m') },
    );

    const refreshTokenRaw = randomBytes(48).toString('hex');
    const tokenHash = createHash('sha256').update(refreshTokenRaw).digest('hex');
    const family = randomBytes(16).toString('hex');

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 days

    await this.prisma.refreshToken.create({
      data: {
        userId,
        tokenHash,
        family,
        expiresAt,
      },
    });

    return {
      accessToken,
      refreshToken: refreshTokenRaw,
      expiresIn: 900, // 15 min in seconds
    };
  }

  async refreshTokens(refreshTokenRaw: string) {
    const tokenHash = createHash('sha256').update(refreshTokenRaw).digest('hex');

    const storedToken = await this.prisma.refreshToken.findUnique({
      where: { tokenHash },
      include: { user: { include: { organizations: true } } },
    });

    if (!storedToken || storedToken.revokedAt || storedToken.expiresAt < new Date()) {
      // If token was already revoked, it's a reuse attack — revoke entire family
      if (storedToken?.revokedAt) {
        await this.prisma.refreshToken.updateMany({
          where: { family: storedToken.family },
          data: { revokedAt: new Date() },
        });
      }
      throw new Error('Invalid refresh token');
    }

    // Revoke old token (rotation)
    await this.prisma.refreshToken.update({
      where: { id: storedToken.id },
      data: { revokedAt: new Date() },
    });

    // Get current org context
    const orgUser = storedToken.user.organizations[0]; // Default to first org
    if (!orgUser) throw new Error('User has no organization');

    return this.generateTokenPair(
      storedToken.userId,
      orgUser.orgId,
      orgUser.role,
      storedToken.user.email,
    );
  }

  async revokeAllUserTokens(userId: string) {
    await this.prisma.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }
}
```

#### Password Service

```typescript
// apps/api/src/modules/auth/services/password.service.ts
import { Injectable } from '@nestjs/common';
import * as argon2 from 'argon2';

@Injectable()
export class PasswordService {
  async hash(password: string): Promise<string> {
    return argon2.hash(password, {
      type: argon2.argon2id,
      memoryCost: 65536,  // 64 MB
      timeCost: 3,
      parallelism: 1,
    });
  }

  async verify(hash: string, password: string): Promise<boolean> {
    return argon2.verify(hash, password);
  }

  validate(password: string): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    if (password.length < 8) errors.push('Must be at least 8 characters');
    if (!/[A-Z]/.test(password)) errors.push('Must contain uppercase letter');
    if (!/[a-z]/.test(password)) errors.push('Must contain lowercase letter');
    if (!/[0-9]/.test(password)) errors.push('Must contain a number');
    return { valid: errors.length === 0, errors };
  }
}
```

#### Auth Controller

```typescript
// apps/api/src/modules/auth/auth.controller.ts
import { Controller, Post, Body, HttpCode, HttpStatus, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto, LoginDto, RefreshDto, ForgotPasswordDto, ResetPasswordDto } from './dto';
import { Throttle } from '@nestjs/throttler';
import { Public } from '../shared/decorators/public.decorator';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Throttle({ default: { limit: 3, ttl: 60000 } }) // 3 per minute
  @Post('register')
  async register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Public()
  @Throttle({ default: { limit: 5, ttl: 60000 } }) // 5 per minute
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(@Body() dto: RefreshDto) {
    return this.authService.refreshTokens(dto.refreshToken);
  }

  @Public()
  @Throttle({ default: { limit: 3, ttl: 300000 } }) // 3 per 5 min
  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  async forgotPassword(@Body() dto: ForgotPasswordDto) {
    return this.authService.forgotPassword(dto.email);
  }

  @Public()
  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  async resetPassword(@Body() dto: ResetPasswordDto) {
    return this.authService.resetPassword(dto.token, dto.newPassword);
  }
}
```

#### Auth DTOs with Zod Validation

```typescript
// apps/api/src/modules/auth/dto/index.ts
import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().min(2).max(255),
  email: z.string().email().max(320),
  password: z.string().min(8).max(128),
  orgName: z.string().min(2).max(255),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const refreshSchema = z.object({
  refreshToken: z.string().min(1),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email(),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1),
  newPassword: z.string().min(8).max(128),
});

export type RegisterDto = z.infer<typeof registerSchema>;
export type LoginDto = z.infer<typeof loginSchema>;
export type RefreshDto = z.infer<typeof refreshSchema>;
export type ForgotPasswordDto = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordDto = z.infer<typeof resetPasswordSchema>;
```

---

### T2.1–T2.6: Multi-Tenant Context Middleware

#### Tenant Middleware

```typescript
// apps/api/src/modules/core/database/tenant.middleware.ts
// Pattern: Chatwoot uses account_id scoping on every query
// Pattern: Whatomate uses OrganizationID on every GORM model

import { Injectable, NestMiddleware, ForbiddenException } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class TenantMiddleware implements NestMiddleware {
  use(req: Request, _res: Response, next: NextFunction) {
    // orgId comes from JWT payload (set by JwtAuthGuard)
    const orgId = (req as any).user?.orgId;

    if (!orgId && !this.isPublicRoute(req.path)) {
      throw new ForbiddenException('Tenant context required');
    }

    // Attach to request for downstream use
    (req as any).tenantId = orgId;
    next();
  }

  private isPublicRoute(path: string): boolean {
    const publicPaths = ['/health', '/auth/', '/api/public/'];
    return publicPaths.some((p) => path.startsWith(p));
  }
}
```

#### Prisma Tenant Extension

```typescript
// apps/api/src/modules/core/database/prisma-tenant.extension.ts
// Auto-injects orgId into all queries on tenant-scoped tables

import { Prisma } from '@prisma/client';

const TENANT_SCOPED_MODELS = [
  'Contact', 'Deal', 'Activity', 'Team', 'Invitation',
  'SocialAccount', 'Post', 'Campaign', 'AutomationRule',
  // Add models as they're created in future sprints
];

export function createTenantExtension(getOrgId: () => string | undefined) {
  return Prisma.defineExtension({
    query: {
      $allOperations({ model, operation, args, query }) {
        if (!model || !TENANT_SCOPED_MODELS.includes(model)) {
          return query(args);
        }

        const orgId = getOrgId();
        if (!orgId) return query(args); // Skip for system operations

        // Auto-inject orgId into WHERE clauses
        if (['findMany', 'findFirst', 'findUnique', 'count', 'aggregate'].includes(operation)) {
          args.where = { ...args.where, orgId };
        }

        // Auto-inject orgId into CREATE data
        if (['create', 'createMany'].includes(operation)) {
          if (operation === 'create') {
            args.data = { ...args.data, orgId };
          }
        }

        // Auto-inject orgId into UPDATE/DELETE where
        if (['update', 'updateMany', 'delete', 'deleteMany'].includes(operation)) {
          args.where = { ...args.where, orgId };
        }

        return query(args);
      },
    },
  });
}
```

#### Decorators

```typescript
// apps/api/src/modules/shared/decorators/current-user.decorator.ts
import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const CurrentUser = createParamDecorator(
  (data: string | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const user = request.user;
    return data ? user?.[data] : user;
  },
);

// apps/api/src/modules/shared/decorators/current-org.decorator.ts
export const CurrentOrg = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    return request.user?.orgId;
  },
);
```

#### Tenant Isolation Test

```typescript
// apps/api/test/tenant-isolation.e2e-spec.ts
describe('Tenant Isolation', () => {
  let orgA: { id: string; token: string };
  let orgB: { id: string; token: string };

  beforeAll(async () => {
    // Create two separate organizations with users
    orgA = await createTestOrgWithUser('Org A', 'admin-a@test.com');
    orgB = await createTestOrgWithUser('Org B', 'admin-b@test.com');
  });

  it('Org A user cannot see Org B data', async () => {
    // Create a contact in Org B
    await request(app.getHttpServer())
      .post('/api/v1/contacts')
      .set('Authorization', `Bearer ${orgB.token}`)
      .send({ name: 'Secret Contact', email: 'secret@orgb.com' })
      .expect(201);

    // Org A queries contacts — should NOT see Org B's contact
    const response = await request(app.getHttpServer())
      .get('/api/v1/contacts')
      .set('Authorization', `Bearer ${orgA.token}`)
      .expect(200);

    expect(response.body.data).toHaveLength(0);
    expect(response.body.data.find((c: any) => c.email === 'secret@orgb.com')).toBeUndefined();
  });

  it('Direct ID access across tenants returns 404', async () => {
    // Create contact in Org A
    const created = await request(app.getHttpServer())
      .post('/api/v1/contacts')
      .set('Authorization', `Bearer ${orgA.token}`)
      .send({ name: 'OrgA Contact', email: 'contact@orga.com' })
      .expect(201);

    // Org B tries to access Org A's contact by ID — should get 404
    await request(app.getHttpServer())
      .get(`/api/v1/contacts/${created.body.data.id}`)
      .set('Authorization', `Bearer ${orgB.token}`)
      .expect(404);
  });
});
```

---

### T3.1–T3.6: RBAC System

#### Permission Matrix

```typescript
// packages/shared/src/auth/permissions.ts
// Inspired by Chatwoot's 22 Pundit policies + Whatomate's 3-role system

export enum Permission {
  // Organization
  ORG_VIEW = 'org:view',
  ORG_UPDATE = 'org:update',
  ORG_DELETE = 'org:delete',
  ORG_BILLING = 'org:billing',

  // Users & Teams
  USER_INVITE = 'user:invite',
  USER_REMOVE = 'user:remove',
  USER_ROLE_CHANGE = 'user:role_change',
  TEAM_MANAGE = 'team:manage',

  // Contacts (Sprint 03)
  CONTACT_VIEW = 'contact:view',
  CONTACT_CREATE = 'contact:create',
  CONTACT_UPDATE = 'contact:update',
  CONTACT_DELETE = 'contact:delete',
  CONTACT_EXPORT = 'contact:export',
  CONTACT_IMPORT = 'contact:import',

  // Deals (Sprint 04)
  DEAL_VIEW = 'deal:view',
  DEAL_CREATE = 'deal:create',
  DEAL_UPDATE = 'deal:update',
  DEAL_DELETE = 'deal:delete',

  // Social (Sprint 06-08)
  SOCIAL_VIEW = 'social:view',
  SOCIAL_POST = 'social:post',
  SOCIAL_SCHEDULE = 'social:schedule',
  SOCIAL_CONNECT = 'social:connect',

  // WhatsApp (Sprint 09+)
  WHATSAPP_VIEW = 'whatsapp:view',
  WHATSAPP_SEND = 'whatsapp:send',
  WHATSAPP_CAMPAIGN = 'whatsapp:campaign',
  WHATSAPP_TEMPLATE = 'whatsapp:template',

  // Automation (Sprint 13)
  AUTOMATION_VIEW = 'automation:view',
  AUTOMATION_MANAGE = 'automation:manage',

  // Reports (Sprint 14)
  REPORT_VIEW = 'report:view',
  REPORT_EXPORT = 'report:export',

  // Admin
  ADMIN_SETTINGS = 'admin:settings',
  ADMIN_AUDIT = 'admin:audit',
}

// Role → Permission mapping
// Follows Chatwoot pattern: OWNER > ADMIN > MANAGER > MEMBER > VIEWER
export const RolePermissions: Record<string, Permission[]> = {
  OWNER: Object.values(Permission), // All permissions

  ADMIN: Object.values(Permission).filter(
    (p) => p !== Permission.ORG_DELETE && p !== Permission.ORG_BILLING,
  ),

  MANAGER: [
    Permission.ORG_VIEW,
    Permission.TEAM_MANAGE,
    Permission.CONTACT_VIEW, Permission.CONTACT_CREATE, Permission.CONTACT_UPDATE,
    Permission.CONTACT_EXPORT,
    Permission.DEAL_VIEW, Permission.DEAL_CREATE, Permission.DEAL_UPDATE,
    Permission.SOCIAL_VIEW, Permission.SOCIAL_POST, Permission.SOCIAL_SCHEDULE,
    Permission.WHATSAPP_VIEW, Permission.WHATSAPP_SEND, Permission.WHATSAPP_CAMPAIGN,
    Permission.AUTOMATION_VIEW, Permission.AUTOMATION_MANAGE,
    Permission.REPORT_VIEW, Permission.REPORT_EXPORT,
  ],

  MEMBER: [
    Permission.ORG_VIEW,
    Permission.CONTACT_VIEW, Permission.CONTACT_CREATE, Permission.CONTACT_UPDATE,
    Permission.DEAL_VIEW, Permission.DEAL_CREATE, Permission.DEAL_UPDATE,
    Permission.SOCIAL_VIEW, Permission.SOCIAL_POST,
    Permission.WHATSAPP_VIEW, Permission.WHATSAPP_SEND,
    Permission.AUTOMATION_VIEW,
    Permission.REPORT_VIEW,
  ],

  VIEWER: [
    Permission.ORG_VIEW,
    Permission.CONTACT_VIEW,
    Permission.DEAL_VIEW,
    Permission.SOCIAL_VIEW,
    Permission.WHATSAPP_VIEW,
    Permission.REPORT_VIEW,
  ],
};
```

#### Roles Guard

```typescript
// apps/api/src/modules/shared/guards/roles.guard.ts
import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RolePermissions, Permission } from '@apnastack/shared';

export const ROLES_KEY = 'roles';
export const PERMISSIONS_KEY = 'permissions';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    // Check for required roles
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    // Check for required permissions
    const requiredPermissions = this.reflector.getAllAndOverride<Permission[]>(PERMISSIONS_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles && !requiredPermissions) return true;

    const { user } = context.switchToHttp().getRequest();
    if (!user) throw new ForbiddenException('Authentication required');

    // Role-based check
    if (requiredRoles && !requiredRoles.includes(user.role)) {
      throw new ForbiddenException(`Required role: ${requiredRoles.join(' or ')}`);
    }

    // Permission-based check
    if (requiredPermissions) {
      const userPermissions = RolePermissions[user.role] || [];
      const hasAll = requiredPermissions.every((p) => userPermissions.includes(p));
      if (!hasAll) {
        throw new ForbiddenException('Insufficient permissions');
      }
    }

    return true;
  }
}
```

#### Decorators

```typescript
// apps/api/src/modules/shared/decorators/roles.decorator.ts
import { SetMetadata } from '@nestjs/common';
import { Permission } from '@apnastack/shared';

export const Roles = (...roles: string[]) => SetMetadata('roles', roles);
export const Permissions = (...permissions: Permission[]) => SetMetadata('permissions', permissions);
export const Public = () => SetMetadata('isPublic', true);
```

#### Usage Example

```typescript
// Example: Organization controller with RBAC
@Controller('organizations')
@UseGuards(JwtAuthGuard, RolesGuard)
export class OrganizationController {
  @Get()
  @Permissions(Permission.ORG_VIEW)
  async getOrganization(@CurrentOrg() orgId: string) {
    return this.orgService.findById(orgId);
  }

  @Patch()
  @Permissions(Permission.ORG_UPDATE)
  async updateOrganization(@CurrentOrg() orgId: string, @Body() dto: UpdateOrgDto) {
    return this.orgService.update(orgId, dto);
  }

  @Post('invite')
  @Permissions(Permission.USER_INVITE)
  async inviteUser(@CurrentOrg() orgId: string, @CurrentUser() user: JwtPayload, @Body() dto: InviteDto) {
    return this.orgService.inviteUser(orgId, user.sub, dto);
  }

  @Delete('members/:userId')
  @Roles('OWNER', 'ADMIN')
  async removeMember(@CurrentOrg() orgId: string, @Param('userId') userId: string) {
    return this.orgService.removeMember(orgId, userId);
  }
}
```

---

### T5.1–T5.7: Frontend Auth & Onboarding UI

#### Login Page Component Structure

```
apps/web/src/app/(auth)/
├── login/
│   └── page.tsx              # Email/password form + Google OAuth
├── register/
│   └── page.tsx              # Registration form
├── verify-email/
│   └── page.tsx              # Email verification handler
├── forgot-password/
│   └── page.tsx              # Password reset request
├── reset-password/
│   └── page.tsx              # New password form
├── accept-invite/
│   └── page.tsx              # Invitation acceptance
└── layout.tsx                # Auth layout (centered card, gradient bg)
```

#### Onboarding Wizard Steps

```
Step 1: Organization Setup
├── Organization name
├── Industry (dropdown: Retail, Education, Healthcare, Real Estate, etc.)
├── Team size (1-5, 6-20, 21-50, 50+)
├── Timezone (auto-detected, editable)
└── Currency (INR default)

Step 2: Invite Team (Optional, can skip)
├── Email input (add multiple)
├── Role selector per invitee
└── "Send Invitations" / "Skip for now"

Step 3: Connect First Channel (Optional, can skip)
├── WhatsApp (primary CTA — biggest button)
├── Email (secondary)
├── Social (coming soon badges)
└── "Connect Later" / "Go to Dashboard"
```

#### Auth Layout (Premium Dark Design)

```tsx
// apps/web/src/app/(auth)/layout.tsx
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden"
         style={{ background: 'var(--color-bg-primary)' }}>
      {/* Animated gradient background */}
      <div className="absolute inset-0 opacity-30">
        <div className="absolute top-[-50%] left-[-50%] w-[200%] h-[200%] 
             bg-[radial-gradient(circle_at_30%_40%,rgba(59,130,246,0.15),transparent_50%),
                 radial-gradient(circle_at_70%_60%,rgba(139,92,246,0.1),transparent_50%)]
             animate-slow-drift" />
      </div>
      
      {/* Auth card */}
      <div className="relative z-10 w-full max-w-md mx-4">
        <div className="backdrop-blur-xl rounded-2xl border p-8 shadow-lg"
             style={{ 
               background: 'rgba(17, 17, 24, 0.8)',
               borderColor: 'var(--color-border)' 
             }}>
          {/* Logo */}
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold" style={{ color: 'var(--color-text-primary)' }}>
              ApnaStack
            </h1>
            <p className="text-sm mt-1" style={{ color: 'var(--color-text-secondary)' }}>
              CRM + Social + WhatsApp — Unified
            </p>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
```

---

### T6.4–T6.7: Security Hardening

#### Security Checklist

```
Authentication Security:
├── [x] Passwords hashed with argon2id (memory-hard)
├── [x] JWT access tokens short-lived (15 min)
├── [x] Refresh token rotation (one-time use)
├── [x] Refresh token family detection (reuse = revoke all)
├── [x] Rate limiting on auth endpoints
├── [x] Email verification required for login
├── [x] Password complexity validation
└── [ ] 2FA/TOTP (Phase 4 — Sprint 12+)

Session Security:
├── [x] httpOnly cookies (no JS access)
├── [x] SameSite=Strict
├── [x] Secure flag in production
├── [x] CSRF token validation
└── [x] Session stored server-side (not just JWT)

Tenant Security:
├── [x] orgId injected from JWT (server-side, not client-controlled)
├── [x] Prisma extension auto-filters by orgId
├── [x] PostgreSQL RLS as backup layer
├── [x] Cross-tenant access returns 404 (not 403 — info leak prevention)
└── [x] Tenant isolation integration tests
```

---

## 📦 Extraction Sources for This Sprint

| Task | Source Repo | What to Extract | License | Notes |
|:--|:--|:--|:--|:--|
| RBAC pattern | Chatwoot | Pundit policy structure (22 policies) | ✅ MIT | Adopt pattern → NestJS guards |
| AccountUser roles | Chatwoot | `account_users` join table with roles | ✅ MIT | Simplified to our Role enum |
| JWT refresh tokens | Whatomate | Token rotation with family detection | ⚠️ AGPL | **Study pattern only, rewrite** |
| SSO multi-provider | Whatomate | 5-provider OAuth with custom OIDC | ⚠️ AGPL | **Study only, use NextAuth.js** |
| API key hashing | Whatomate | bcrypt hash + prefix-indexed keys | ⚠️ AGPL | **Study, reimplement with argon2** |
| Team management | Whatomate | Team + TeamMember + assignment strategy | ⚠️ AGPL | **Rewrite from scratch** |
| Custom attributes | Chatwoot | JSONB custom_attributes on entities | ✅ MIT | Adopt pattern |

---

## ✅ Sprint 02 Acceptance Criteria

| # | Criteria | How to Verify |
|:--|:--|:--|
| AC1 | User can register with email + password and create an org | POST `/auth/register` returns 201 + tokens |
| AC2 | User can login and receive JWT + refresh token | POST `/auth/login` returns tokens |
| AC3 | Refresh token rotation works (old token invalidated) | Use refresh → old token rejected |
| AC4 | Google OAuth login works | Click Google button → redirected → authed |
| AC5 | Protected endpoints return 401 without token | GET `/organizations` without auth → 401 |
| AC6 | RBAC: VIEWER cannot invite users | POST `/organizations/invite` as VIEWER → 403 |
| AC7 | RBAC: OWNER can do everything | All endpoints accessible as OWNER |
| AC8 | Tenant isolation: Org A cannot see Org B data | Integration test passes |
| AC9 | Invitation flow works end-to-end | Invite → email → accept → user joins org |
| AC10 | Onboarding wizard renders and saves settings | Register → wizard completes → dashboard |
| AC11 | Rate limiting blocks brute force | 6th login attempt in 1 min → 429 |
| AC12 | Password reset email flow works | Request → email (Mailhog) → reset → login with new password |

---

## 🔗 Module Structure After Sprint 02

```
apps/api/src/modules/
├── auth/
│   ├── auth.module.ts
│   ├── auth.controller.ts
│   ├── auth.service.ts
│   ├── services/
│   │   ├── token.service.ts
│   │   ├── password.service.ts
│   │   └── email.service.ts
│   ├── dto/
│   │   └── index.ts (register, login, refresh, reset schemas)
│   ├── guards/
│   │   ├── jwt-auth.guard.ts
│   │   └── google-oauth.guard.ts
│   └── strategies/
│       ├── jwt.strategy.ts
│       └── google.strategy.ts
├── organization/
│   ├── organization.module.ts
│   ├── organization.controller.ts
│   ├── organization.service.ts
│   ├── invitation.controller.ts
│   └── invitation.service.ts
├── user/
│   ├── user.module.ts
│   ├── user.controller.ts
│   └── user.service.ts
├── team/
│   ├── team.module.ts
│   ├── team.controller.ts
│   └── team.service.ts
├── core/
│   └── (from Sprint 01)
├── health/
│   └── (from Sprint 01)
└── shared/
    ├── decorators/
    │   ├── current-user.decorator.ts
    │   ├── current-org.decorator.ts
    │   ├── roles.decorator.ts
    │   └── public.decorator.ts
    ├── guards/
    │   ├── roles.guard.ts
    │   └── api-key.guard.ts
    └── (from Sprint 01)
```

---

## 🔄 Retrospective Template

| Metric | Planned | Actual |
|:--|:--|:--|
| Duration | 14 days | |
| Lines Extracted | ~100 (patterns only) | |
| Lines Written New | ~3000 | |
| Extraction Ratio | 3% (auth is mostly new) | |
| AGPL Lines Added | 0 (studied Whatomate, didn't copy) | |
| DB Migrations | 1 (Session, RefreshToken, Verification, Invitation, Team) | |
| API Endpoints | ~15 (auth: 5, org: 4, user: 3, team: 4) | |
| UI Pages | 7 (login, register, verify, forgot, reset, invite, onboarding) | |
| Tests Written | ~20 (auth e2e, RBAC unit, tenant isolation) | |

---

> **Next Sprint**: [Sprint_03_Contacts_Companies.md](../Phase_1_CRM_MVP/Sprint_03_Contacts_Companies.md) — Contact/Company CRUD, search, import/export, tags, custom attributes, merge/dedup
