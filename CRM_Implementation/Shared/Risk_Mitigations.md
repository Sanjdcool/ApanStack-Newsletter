# Risk Mitigations — Implementation Playbook

> **Status**: Active throughout all sprints  
> **Updated**: 2026-02-14  
> **Reference**: [`project_readiness_analysis.md`](file:///d:/Interview%20Prep/GitHub/CRM%20WA/Future%20SMB%20CRM/Planning/project_readiness_analysis.md)

---

## Risk 1: AGPL Code Contamination

**Risk**: Accidentally shipping AGPL-derived code without tracking → legal liability  
**Severity**: 🔴 Critical  
**Strategy**: Build first, comply later — but **tag every piece of AGPL-derived code**

### Mitigation: 3-Layer Defense

| Layer | What | When |
|-------|------|------|
| **Pre-Commit Hook** | `bash scripts/license-debt-scan.sh --strict` via Husky | Every commit |
| **CI Gate** | Same scanner in `--strict` mode in GitHub Actions | Every PR |
| **Manual Review** | Check LICENSE-DEBT count in sprint retrospective | End of each sprint |

### Required Tag Format

Every file containing AGPL-derived logic MUST have this comment at the top:

```typescript
// LICENSE-DEBT: Source: <RepoName>, License: AGPL-3.0, Rewrite-By: Sprint <N>
```

**Examples:**
```typescript
// LICENSE-DEBT: Source: Frappe CRM, License: AGPL-3.0, Rewrite-By: Sprint 12
// LICENSE-DEBT: Source: EspoCRM, License: AGPL-3.0, Rewrite-By: Sprint 15
// LICENSE-DEBT: Source: Whatomate, License: AGPL-3.0, Rewrite-By: Sprint 14
```

### Rewrite Schedule

| Source Repo | Debt Sprints | Rewrite Deadline | Approx Files |
|------------|-------------|-----------------|-------------|
| Frappe CRM | 03, 04, 08 | Post-MVP Phase 5 | ~15 |
| EspoCRM | 03–08 | Post-MVP Phase 5 | ~30 |
| Whatomate | 02, 05, 07, 09, 11 | Post-MVP Phase 5 | ~25 |
| Postiz | 10–12 | Post-MVP Phase 5 | ~15 |
| Twenty CRM | 04, 07, 25 | Post-MVP Phase 5 | ~10 |

### Scanner Details

Full scanner script in [`Sprint_01_Project_Setup.md`](file:///d:/Interview%20Prep/GitHub/CRM%20WA/Future%20SMB%20CRM/Implementation/Phase_0_Foundation/Sprint_01_Project_Setup.md) (T7.6). Detects:
- 20+ AGPL repo fingerprints (class names, imports, function patterns)
- File names matching AGPL repo modules
- Copy-paste indicators (copyright headers, license text)
- False positive allowlist at `scripts/license-debt-allowlist.txt`

---

## Risk 2: Extraction Takes Longer Than Expected

**Risk**: Translating Ruby/Python/Go/PHP → TypeScript is a rewrite, not a copy — could double Sprint 03–08 estimates  
**Severity**: 🟠 High  
**Strategy**: Budget time buffers and use the right approach per source language

### Mitigation: Per-Language Extraction Speed

| Source Language | Extraction Speed | Approach | Example |
|----------------|-----------------|----------|---------|
| **TypeScript** (Evolution API) | ⚡ Fast — direct copy + adapt | Copy file → rename → adjust imports → done | WhatsApp gateway (Sprint 09) |
| **Ruby** (Chatwoot, MIT) | 🟡 Medium — translate patterns | Read Ruby → understand logic → write TypeScript | Contact model, automation rules |
| **Python** (Frappe CRM) | 🔴 Slow — pattern study only | Study data model + business rules → write from scratch | Deal pipeline, lead conversion |
| **Go** (Whatomate) | 🔴 Slow — pattern study only | Study struct + handler patterns → write from scratch | SLA engine, chatbot processor |
| **PHP** (EspoCRM) | 🔴 Slow — pattern study only | Study entity + tool patterns → write from scratch | Email tools, formula engine |

### Sprint Buffer Rule

| Sprint Estimate | Realistic Target | Buffer |
|----------------|-----------------|--------|
| 2 weeks (14 days) | 3 weeks (21 days) | +50% |

### Automated: Extraction Complexity Analyzer

Run before starting any sprint to see the buffered timeline:

```bash
# Analyze all sprints
bash scripts/extraction-analyzer.sh

# Analyze single sprint
bash scripts/extraction-analyzer.sh --sprint 03
```

**What it outputs:**
- Per-sprint complexity multiplier based on source language
- Buffered time estimate (auto-calculated)
- Risk level: 🟢 LOW (TypeScript→TypeScript), 🟡 MEDIUM (Ruby→TypeScript), 🔴 HIGH (PHP/Go→TypeScript)
- High-risk sprint warnings with extra days needed
- Total project timeline with buffer vs base estimate

**Complexity multipliers used:**

| Source Language | Multiplier | Reasoning |
|----------------|-----------|-----------|
| TypeScript → TypeScript | 1.0x (direct copy) | Same language, same patterns |
| Greenfield / Pattern-only | 1.2x | No translation, but design effort |
| TypeScript (AGPL, study) | 1.2x | Same language, but must rewrite |
| Ruby → TypeScript | 1.5x | ActiveRecord → Prisma, different paradigm |
| Python → TypeScript | 1.6x | Frappe metaprogramming → explicit code |
| Go → TypeScript | 1.7x | Goroutines → async/await, struct → class |
| PHP → TypeScript | 1.8x | Most different paradigm |

Script location: [`extraction-analyzer.sh`](file:///d:/Interview%20Prep/GitHub/CRM%20WA/Future%20SMB%20CRM/Implementation/Shared/scripts/extraction-analyzer.sh)

### Extraction Approach (DO vs DON'T)

**✅ DO:** Study the *what* from reference repos:
- Data model (which fields, relationships, indexes)
- Business rules (what validation, what edge cases)
- API shape (what endpoints, what request/response)
- Then write fresh TypeScript

**❌ DON'T:** Try to translate code line-by-line:
- Don't port Ruby `ActiveRecord` patterns literally
- Don't convert Python `frappe.call()` syntax
- Don't translate Go structs field-by-field

### Fastest Path Per Sprint

| Sprint | Fastest Source | Why |
|--------|--------------|-----|
| Sprint 03 (Contacts) | Chatwoot (MIT, Ruby) | Most complete contact model — study fields, write Prisma |
| Sprint 04 (Pipeline) | Frappe CRM (AGPL) | Best deal/stage model — study, rewrite |
| Sprint 06 (Email) | Chatwoot (MIT, Ruby) | Email threading pattern well-documented |
| Sprint 09 (WhatsApp) | **Evolution API (Apache, TypeScript)** ⚡ | Direct extraction — same language! |
| Sprint 10 (Social) | Postiz (AGPL, TypeScript) | Same language but AGPL — study patterns carefully |

---

## Risk 3: Third-Party API Accounts Not Ready

**Risk**: Missing developer accounts block integration testing  
**Severity**: 🟠 High (blocks Sprint 09)  
**Strategy**: Build first, link APIs after project completion

### Mitigation: Mock Everything During Development

| API | Mock Strategy | Sprint |
|-----|--------------|--------|
| WhatsApp (Meta) | Mock webhook payloads via Postman + mock API responses | 09 |
| Instagram/Facebook | Mock OAuth flow + sample Graph API responses | 10 |
| Email (SMTP) | Mailhog for local testing (already in Docker setup) | 06 |
| OpenAI | Local Ollama or fixed JSON mock responses | 18 |
| Payments (Razorpay) | Razorpay test mode with test API keys | 15 |
| SERP API | Static JSON fixtures for keyword data | 22 |

### Platform Accounts to Create NOW

| Account | Lead Time | Action |
|---------|-----------|--------|
| **Meta Developer Account** | 2-4 weeks verification | Apply immediately |
| **Domain registration** | 1-2 days | Register `apnastack.com` |
| **Google Cloud Console** | Instant | Create project, enable APIs |

### Post-Completion Linking

All APIs are **per-tenant** — customers configure via settings UI. After build:
1. Enter Meta credentials in WhatsApp settings
2. Set webhook URL to production domain
3. Connect OAuth accounts via the UI you built
4. Switch payment provider to live mode

Full details: [`22_Third_Party_API_Integration.md`](file:///d:/Interview%20Prep/GitHub/CRM%20WA/Future%20SMB%20CRM/Planning/22_Third_Party_API_Integration.md)

---

## Quick Reference: Risk Dashboard

| # | Risk | Severity | Mitigation | Status |
|---|------|----------|-----------|--------|
| 1 | AGPL code contamination | 🔴 Critical | LICENSE-DEBT scanner + CI gate + pre-commit hook | ✅ Implemented in Sprint 01 |
| 2 | Extraction time overrun | 🟠 High | 50% buffer per sprint + pattern-study approach | ✅ Documented |
| 3 | Third-party APIs not ready | 🟠 High | Mock everything + apply Meta account NOW | ✅ Documented |
| 4 | Version breakage mid-dev | 🟠 High | Exact version pinning in VERSIONS.md | ✅ Implemented |
| 5 | No design system components | 🟠 High | 40 Shadcn components inventoried + preview page | ✅ Implemented |
| 6 | Development speed too slow | 🟡 Medium | npm packages + NestJS generators + Lean MVP | ✅ Documented |

**Acceleration Strategies**: [`Sprint_Acceleration.md`](file:///d:/Interview%20Prep/GitHub/CRM%20WA/Future%20SMB%20CRM/Implementation/Shared/Sprint_Acceleration.md)
