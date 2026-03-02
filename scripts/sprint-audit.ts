/**
 * Letterstack Sprint Audit Script
 * Tracks parallel frontend + backend development progress in a Next.js monorepo.
 *
 * What it tracks:
 *  - API routes (app/api/** /route.ts) — what endpoints exist
 *  - Page routes (app/** /page.tsx) — what pages exist
 *  - Client components — which ones call fetch() or server actions
 *  - Prisma models — what's in the DB schema
 *  - fetch() calls in components — which API routes are actually consumed
 *  - Coverage: page → API wiring completeness
 *
 * Usage:
 *   npx tsx scripts/sprint-audit.ts
 *   npx tsx scripts/sprint-audit.ts --baseline
 *   npx tsx scripts/sprint-audit.ts --diff
 */

import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

// ── Config ──────────────────────────────────────────────────────────────

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const REPORTS_DIR = path.join(ROOT, 'reports');
const BASELINE_DIR = path.join(REPORTS_DIR, 'baselines');

// ── Types ───────────────────────────────────────────────────────────────

interface ApiRoute {
    route: string;        // e.g. /api/posts
    file: string;         // relative path to route.ts
    methods: string[];    // GET, POST, PUT, DELETE, PATCH found in file
}

interface PageRoute {
    route: string;        // e.g. /dashboard/analytics
    file: string;
    isServerComponent: boolean;
    fetchesCalled: string[]; // /api/... URLs called via fetch()
    actionsCalled: string[]; // server action imports
}

interface PrismaModel {
    name: string;
    fields: number;
}

interface ClientComponent {
    name: string;
    file: string;
    fetchesCalled: string[];
    serverActionsCalled: string[];
}

interface AuditReport {
    timestamp: string;
    summary: {
        apiRoutes: number;
        pageRoutes: number;
        prismaModels: number;
        clientComponents: number;
        totalFetchCalls: number;
        wiredPages: number;        // pages that call at least one /api/ route
        apiRoutesWithNoConsumer: number;  // API routes not called by any page/component
    };
    apiRoutes: ApiRoute[];
    pageRoutes: PageRoute[];
    prismaModels: PrismaModel[];
    clientComponents: ClientComponent[];
    unwiredApiRoutes: ApiRoute[];  // exist but nothing calls them
    unwiredPages: PageRoute[];     // pages that make no API calls
}

// ── Scanners ────────────────────────────────────────────────────────────

function scanApiRoutes(): ApiRoute[] {
    const routes: ApiRoute[] = [];
    const apiDir = path.join(ROOT, 'app', 'api');
    if (!fs.existsSync(apiDir)) return routes;

    function walk(dir: string, prefix: string) {
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
            const fullPath = path.join(dir, entry.name);
            if (entry.isDirectory()) {
                walk(fullPath, `${prefix}/${entry.name}`);
            } else if (entry.name === 'route.ts' || entry.name === 'route.js') {
                const content = fs.readFileSync(fullPath, 'utf-8');
                const methods: string[] = [];
                for (const m of ['GET', 'POST', 'PUT', 'DELETE', 'PATCH']) {
                    if (new RegExp(`export\\s+(async\\s+)?function\\s+${m}\\b`).test(content)) {
                        methods.push(m);
                    }
                }
                routes.push({
                    route: `/api${prefix}`,
                    file: path.relative(ROOT, fullPath).replace(/\\/g, '/'),
                    methods,
                });
            }
        }
    }

    walk(apiDir, '');
    return routes;
}

function scanPageRoutes(): PageRoute[] {
    const pages: PageRoute[] = [];
    const appDir = path.join(ROOT, 'app');
    if (!fs.existsSync(appDir)) return pages;

    function walk(dir: string, prefix: string) {
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
            const fullPath = path.join(dir, entry.name);
            if (entry.isDirectory() && entry.name !== 'api' && !entry.name.startsWith('_')) {
                walk(fullPath, `${prefix}/${entry.name}`);
            } else if (entry.name === 'page.tsx' || entry.name === 'page.ts') {
                const content = fs.readFileSync(fullPath, 'utf-8');
                const isServerComponent = !content.includes("'use client'") && !content.includes('"use client"');

                // Find fetch('/api/...) calls
                const fetchMatches = [...content.matchAll(/fetch\s*\(\s*[`'"](\/api\/[^'"`]+)[`'"]/g)];
                const fetchesCalled = fetchMatches.map(m => m[1]);

                // Find server action imports
                const actionMatches = [...content.matchAll(/from\s+['"]([^'"]*actions[^'"]*)['"]/g)];
                const actionsCalled = actionMatches.map(m => m[1]);

                pages.push({
                    route: prefix || '/',
                    file: path.relative(ROOT, fullPath).replace(/\\/g, '/'),
                    isServerComponent,
                    fetchesCalled,
                    actionsCalled,
                });
            }
        }
    }

    walk(appDir, '');
    return pages;
}

function scanClientComponents(): ClientComponent[] {
    const components: ClientComponent[] = [];
    const compDir = path.join(ROOT, 'components');
    if (!fs.existsSync(compDir)) return components;

    const files = fs.readdirSync(compDir).filter(f => f.endsWith('.tsx') || f.endsWith('.ts'));

    for (const file of files) {
        const fullPath = path.join(compDir, file);
        const content = fs.readFileSync(fullPath, 'utf-8');

        if (!content.includes("'use client'") && !content.includes('"use client"')) continue;

        const fetchMatches = [...content.matchAll(/fetch\s*\(\s*[`'"](\/api\/[^'"`]+)[`'"]/g)];
        const fetchesCalled = fetchMatches.map(m => m[1]);

        // Also catch template literal fetch calls like fetch(`/api/posts/${id}`)
        const templateMatches = [...content.matchAll(/fetch\s*\(\s*`(\/api\/[^`]+)`/g)];
        for (const m of templateMatches) {
            const normalized = m[1].replace(/\$\{[^}]+\}/g, ':param');
            if (!fetchesCalled.includes(normalized)) fetchesCalled.push(normalized);
        }

        const actionMatches = [...content.matchAll(/from\s+['"]([^'"]*actions[^'"]*)['"]/g)];
        const serverActionsCalled = actionMatches.map(m => m[1]);

        if (fetchesCalled.length > 0 || serverActionsCalled.length > 0) {
            components.push({
                name: file.replace(/\.tsx?$/, ''),
                file: path.relative(ROOT, fullPath).replace(/\\/g, '/'),
                fetchesCalled,
                serverActionsCalled,
            });
        }
    }

    return components;
}

function scanPrismaModels(): PrismaModel[] {
    const models: PrismaModel[] = [];
    const schemaPath = path.join(ROOT, 'prisma', 'schema.prisma');
    if (!fs.existsSync(schemaPath)) return models;

    const content = fs.readFileSync(schemaPath, 'utf-8');
    const blocks = content.split(/\n(?=model\s)/);

    for (const block of blocks) {
        const nameMatch = block.match(/^model\s+(\w+)\s*\{/);
        if (!nameMatch) continue;
        const name = nameMatch[1];
        const fieldMatches = block.match(/^\s+\w+\s+\w+/gm) || [];
        models.push({ name, fields: fieldMatches.length });
    }

    return models;
}

// ── Match: which API routes have no consumer ────────────────────────────

function findUnwiredRoutes(apiRoutes: ApiRoute[], pages: PageRoute[], components: ClientComponent[]): ApiRoute[] {
    const allFetchCalls = new Set<string>();

    for (const p of pages) {
        p.fetchesCalled.forEach(f => allFetchCalls.add(f));
    }
    for (const c of components) {
        c.fetchesCalled.forEach(f => allFetchCalls.add(f));
    }

    return apiRoutes.filter(api => {
        return ![...allFetchCalls].some(call => {
            // Normalize dynamic segments: /api/posts/123 → /api/posts/:param
            const normalizedCall = call.replace(/\/[0-9a-f-]{8,}/g, '/:param').replace(/\/:[a-zA-Z]+/g, '/:param');
            const normalizedRoute = api.route.replace(/\/\[[^\]]+\]/g, '/:param');
            return normalizedCall.startsWith(normalizedRoute) || normalizedRoute === normalizedCall;
        });
    });
}

// ── Report Generator ────────────────────────────────────────────────────

function generateReport(): AuditReport {
    console.log('🔍 Scanning API routes (app/api/)...');
    const apiRoutes = scanApiRoutes();
    console.log(`   Found ${apiRoutes.length} API route files`);

    console.log('🔍 Scanning page routes (app/**/page.tsx)...');
    const pageRoutes = scanPageRoutes();
    console.log(`   Found ${pageRoutes.length} pages`);

    console.log('🔍 Scanning client components...');
    const clientComponents = scanClientComponents();
    console.log(`   Found ${clientComponents.length} components with API calls`);

    console.log('🔍 Scanning Prisma schema...');
    const prismaModels = scanPrismaModels();
    console.log(`   Found ${prismaModels.length} models`);

    const wiredPages = pageRoutes.filter(p => p.fetchesCalled.length > 0 || p.actionsCalled.length > 0);
    const totalFetchCalls = pageRoutes.reduce((sum, p) => sum + p.fetchesCalled.length, 0)
        + clientComponents.reduce((sum, c) => sum + c.fetchesCalled.length, 0);

    const unwiredApiRoutes = findUnwiredRoutes(apiRoutes, pageRoutes, clientComponents);
    const unwiredPages = pageRoutes.filter(p => p.fetchesCalled.length === 0 && p.actionsCalled.length === 0);

    return {
        timestamp: new Date().toISOString(),
        summary: {
            apiRoutes: apiRoutes.length,
            pageRoutes: pageRoutes.length,
            prismaModels: prismaModels.length,
            clientComponents: clientComponents.length,
            totalFetchCalls,
            wiredPages: wiredPages.length,
            apiRoutesWithNoConsumer: unwiredApiRoutes.length,
        },
        apiRoutes,
        pageRoutes,
        prismaModels,
        clientComponents,
        unwiredApiRoutes,
        unwiredPages,
    };
}

// ── Markdown Report ─────────────────────────────────────────────────────

function generateMarkdown(report: AuditReport): string {
    const s = report.summary;
    const date = new Date(report.timestamp).toLocaleString('en-US', {
        year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit',
    });

    let md = `# Letterstack Sprint Audit\n\n**Generated:** ${date}\n\n---\n\n`;

    md += `## Summary\n\n`;
    md += `| Metric | Count |\n|--------|-------|\n`;
    md += `| API route files (app/api/) | **${s.apiRoutes}** |\n`;
    md += `| Page routes (app/**/page.tsx) | **${s.pageRoutes}** |\n`;
    md += `| Prisma models | **${s.prismaModels}** |\n`;
    md += `| Client components with API calls | **${s.clientComponents}** |\n`;
    md += `| Total fetch() calls | **${s.totalFetchCalls}** |\n`;
    md += `| Pages wired to API | **${s.wiredPages}** |\n`;
    md += `| API routes with no consumer | **${s.apiRoutesWithNoConsumer}** |\n\n`;

    md += `## 🟢 API Routes (${report.apiRoutes.length})\n\n`;
    md += `| Route | Methods | File |\n|-------|---------|------|\n`;
    for (const r of report.apiRoutes) {
        md += `| \`${r.route}\` | ${r.methods.join(', ')} | ${r.file} |\n`;
    }
    md += `\n`;

    md += `## 📄 Pages (${report.pageRoutes.length})\n\n`;
    md += `| Route | Type | API Calls | Actions |\n|-------|------|-----------|--------|\n`;
    for (const p of report.pageRoutes) {
        const type = p.isServerComponent ? 'Server' : 'Client';
        const apis = p.fetchesCalled.length > 0 ? p.fetchesCalled.map(f => `\`${f}\``).join(', ') : '—';
        const actions = p.actionsCalled.length > 0 ? p.actionsCalled.join(', ') : '—';
        md += `| \`${p.route}\` | ${type} | ${apis} | ${actions} |\n`;
    }
    md += `\n`;

    if (report.unwiredApiRoutes.length > 0) {
        md += `## ⚠️ API Routes With No Consumer (${report.unwiredApiRoutes.length})\n\n`;
        md += `These exist in \`app/api/\` but no page or component calls them:\n\n`;
        md += `| Route | Methods |\n|-------|--------|\n`;
        for (const r of report.unwiredApiRoutes) {
            md += `| \`${r.route}\` | ${r.methods.join(', ')} |\n`;
        }
        md += `\n`;
    }

    if (report.unwiredPages.length > 0) {
        md += `## 🔴 Pages With No API Calls (${report.unwiredPages.length})\n\n`;
        md += `| Route | File |\n|-------|------|\n`;
        for (const p of report.unwiredPages) {
            md += `| \`${p.route}\` | ${p.file} |\n`;
        }
        md += `\n`;
    }

    md += `## 🗄️ Prisma Models (${report.prismaModels.length})\n\n`;
    md += report.prismaModels.map(m => `\`${m.name}\` (${m.fields} fields)`).join(', ') + '\n';

    return md;
}

// ── HTML Dashboard ──────────────────────────────────────────────────────

function generateHtml(report: AuditReport): string {
    const s = report.summary;
    const date = new Date(report.timestamp).toLocaleString('en-US', {
        year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit',
    });
    const wirePercent = s.pageRoutes > 0 ? Math.round((s.wiredPages / s.pageRoutes) * 100) : 0;

    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Letterstack Sprint Audit</title>
<style>
  * { margin:0; padding:0; box-sizing:border-box; }
  body { font-family:'Inter',-apple-system,sans-serif; background:#0a0a1a; color:#e0e0e0; padding:24px; }
  h1 { font-size:26px; background:linear-gradient(135deg,#f97316,#ec4899); -webkit-background-clip:text; -webkit-text-fill-color:transparent; margin-bottom:4px; }
  .sub { color:#666; font-size:13px; margin-bottom:28px; }
  .cards { display:grid; grid-template-columns:repeat(auto-fit,minmax(160px,1fr)); gap:12px; margin-bottom:28px; }
  .card { background:#111827; border:1px solid #1f2937; border-radius:10px; padding:18px; text-align:center; }
  .card .n { font-size:32px; font-weight:700; }
  .card .l { font-size:11px; color:#6b7280; text-transform:uppercase; letter-spacing:.8px; margin-top:6px; }
  .orange .n { color:#f97316; } .pink .n { color:#ec4899; } .green .n { color:#34d399; }
  .blue .n { color:#60a5fa; } .yellow .n { color:#fbbf24; } .red .n { color:#f87171; }
  .prog-bg { height:20px; background:#111827; border-radius:10px; overflow:hidden; border:1px solid #1f2937; margin-bottom:6px; }
  .prog-fill { height:100%; background:linear-gradient(90deg,#f97316,#ec4899); display:flex; align-items:center; justify-content:center; font-size:11px; font-weight:700; color:#fff; min-width:36px; }
  .prog-label { display:flex; justify-content:space-between; font-size:12px; color:#6b7280; margin-bottom:24px; }
  .section { margin-bottom:28px; }
  .section-title { font-size:16px; font-weight:600; margin-bottom:10px; }
  table { width:100%; border-collapse:collapse; background:#111827; border-radius:8px; overflow:hidden; font-size:12px; }
  th { background:#0f172a; text-align:left; padding:8px 12px; color:#6b7280; font-size:11px; text-transform:uppercase; letter-spacing:.5px; }
  td { padding:7px 12px; border-top:1px solid #1f2937; }
  tr:hover td { background:#0f172a; }
  .route { font-family:monospace; color:#a78bfa; }
  .badge { display:inline-block; padding:1px 6px; border-radius:4px; font-size:10px; font-weight:700; }
  .badge-GET { background:#065f46; color:#6ee7b7; }
  .badge-POST { background:#1e3a5f; color:#93c5fd; }
  .badge-PUT { background:#713f12; color:#fcd34d; }
  .badge-DELETE { background:#7f1d1d; color:#fca5a5; }
  .badge-PATCH { background:#4c1d95; color:#c4b5fd; }
  .badge-server { background:#1e3a5f; color:#93c5fd; }
  .badge-client { background:#064e3b; color:#6ee7b7; }
</style>
</head>
<body>
<h1>🔎 Letterstack Sprint Audit</h1>
<p class="sub">Generated ${date}</p>

<div class="cards">
  <div class="card orange"><div class="n">${s.apiRoutes}</div><div class="l">API Routes</div></div>
  <div class="card pink"><div class="n">${s.pageRoutes}</div><div class="l">Pages</div></div>
  <div class="card blue"><div class="n">${s.prismaModels}</div><div class="l">Prisma Models</div></div>
  <div class="card green"><div class="n">${s.wiredPages}</div><div class="l">Wired Pages</div></div>
  <div class="card yellow"><div class="n">${s.totalFetchCalls}</div><div class="l">fetch() Calls</div></div>
  <div class="card red"><div class="n">${s.apiRoutesWithNoConsumer}</div><div class="l">Unwired APIs</div></div>
</div>

<div class="prog-bg"><div class="prog-fill" style="width:${wirePercent}%">${wirePercent}%</div></div>
<div class="prog-label"><span>Page → API Wiring Coverage</span><span>${s.wiredPages} / ${s.pageRoutes} pages wired</span></div>

<div class="section">
  <div class="section-title">🟢 API Routes (${report.apiRoutes.length})</div>
  <table><thead><tr><th>Route</th><th>Methods</th><th>File</th></tr></thead><tbody>
  ${report.apiRoutes.map(r => `<tr><td class="route">${r.route}</td><td>${r.methods.map(m => `<span class="badge badge-${m}">${m}</span>`).join(' ')}</td><td style="color:#6b7280;font-size:11px">${r.file}</td></tr>`).join('')}
  </tbody></table>
</div>

<div class="section">
  <div class="section-title">📄 Pages (${report.pageRoutes.length})</div>
  <table><thead><tr><th>Route</th><th>Type</th><th>API Calls</th></tr></thead><tbody>
  ${report.pageRoutes.map(p => `<tr>
    <td class="route">${p.route}</td>
    <td><span class="badge badge-${p.isServerComponent ? 'server' : 'client'}">${p.isServerComponent ? 'Server' : 'Client'}</span></td>
    <td style="color:#a78bfa;font-size:11px">${p.fetchesCalled.length > 0 ? p.fetchesCalled.join(', ') : p.actionsCalled.length > 0 ? '(server action)' : '—'}</td>
  </tr>`).join('')}
  </tbody></table>
</div>

${report.unwiredApiRoutes.length > 0 ? `
<div class="section">
  <div class="section-title">⚠️ API Routes With No Consumer (${report.unwiredApiRoutes.length})</div>
  <table><thead><tr><th>Route</th><th>Methods</th></tr></thead><tbody>
  ${report.unwiredApiRoutes.map(r => `<tr><td class="route">${r.route}</td><td>${r.methods.map(m => `<span class="badge badge-${m}">${m}</span>`).join(' ')}</td></tr>`).join('')}
  </tbody></table>
</div>` : ''}

<div class="section">
  <div class="section-title">🗄️ Prisma Models (${report.prismaModels.length})</div>
  <div style="display:flex;flex-wrap:wrap;gap:6px;background:#111827;padding:14px;border-radius:8px;border:1px solid #1f2937">
  ${report.prismaModels.map(m => `<span style="background:#1e3a5f;color:#93c5fd;padding:2px 8px;border-radius:10px;font-size:11px;font-weight:600">${m.name}</span>`).join('')}
  </div>
</div>
</body></html>`;
}

// ── Main ────────────────────────────────────────────────────────────────

function main() {
    const args = process.argv.slice(2);
    const isBaseline = args.includes('--baseline');
    const isDiff = args.includes('--diff');

    if (!fs.existsSync(REPORTS_DIR)) fs.mkdirSync(REPORTS_DIR, { recursive: true });
    if (!fs.existsSync(BASELINE_DIR)) fs.mkdirSync(BASELINE_DIR, { recursive: true });

    const report = generateReport();
    const mdContent = generateMarkdown(report);
    const htmlContent = generateHtml(report);

    // Always write latest
    fs.writeFileSync(path.join(REPORTS_DIR, 'sprint-audit.json'), JSON.stringify(report, null, 2));
    fs.writeFileSync(path.join(REPORTS_DIR, 'sprint-audit.md'), mdContent);
    fs.writeFileSync(path.join(REPORTS_DIR, 'sprint-audit.html'), htmlContent);

    if (isBaseline) {
        const now = new Date();
        const slug = `${now.toISOString().slice(0, 10)}_${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}`;
        fs.writeFileSync(path.join(BASELINE_DIR, `baseline-${slug}.json`), JSON.stringify(report, null, 2));
        fs.writeFileSync(path.join(BASELINE_DIR, `baseline-${slug}.md`), mdContent);
        fs.writeFileSync(path.join(BASELINE_DIR, `baseline-${slug}.html`), htmlContent);
        console.log(`📸 Baseline saved: baseline-${slug}`);
    }

    if (isDiff) {
        const baselines = fs.readdirSync(BASELINE_DIR).filter((f: string) => f.endsWith('.json')).sort();
        if (baselines.length > 0) {
            const baseline = JSON.parse(fs.readFileSync(path.join(BASELINE_DIR, baselines[baselines.length - 1]), 'utf-8')) as AuditReport;
            const b = baseline.summary;
            const r = report.summary;
            console.log('\n📊 SPRINT DIFF:');
            console.log(`   Baseline: ${baseline.timestamp}`);
            console.log(`   ──────────────────────────────────────`);
            console.log(`   API routes:      ${b.apiRoutes} → ${r.apiRoutes}  (${r.apiRoutes - b.apiRoutes >= 0 ? '+' : ''}${r.apiRoutes - b.apiRoutes})`);
            console.log(`   Pages:           ${b.pageRoutes} → ${r.pageRoutes}  (${r.pageRoutes - b.pageRoutes >= 0 ? '+' : ''}${r.pageRoutes - b.pageRoutes})`);
            console.log(`   Prisma models:   ${b.prismaModels} → ${r.prismaModels}  (${r.prismaModels - b.prismaModels >= 0 ? '+' : ''}${r.prismaModels - b.prismaModels})`);
            console.log(`   Wired pages:     ${b.wiredPages} → ${r.wiredPages}  (${r.wiredPages - b.wiredPages >= 0 ? '+' : ''}${r.wiredPages - b.wiredPages})`);
            console.log(`   Unwired APIs:    ${b.apiRoutesWithNoConsumer} → ${r.apiRoutesWithNoConsumer}`);
        } else {
            console.log('\n⚠️  No baseline found. Run with --baseline first.');
        }
    }

    // Summary
    const s = report.summary;
    console.log('\n' + '═'.repeat(52));
    console.log('  LETTERSTACK AUDIT — ' + new Date().toLocaleDateString());
    console.log('═'.repeat(52));
    console.log(`  API Routes:        ${s.apiRoutes}`);
    console.log(`  Pages:             ${s.pageRoutes}`);
    console.log(`  Prisma Models:     ${s.prismaModels}`);
    console.log(`  Wired Pages:       ${s.wiredPages} / ${s.pageRoutes}`);
    console.log(`  Total fetch():     ${s.totalFetchCalls}`);
    console.log(`  ⚠️  Unwired APIs:  ${s.apiRoutesWithNoConsumer}`);
    console.log('═'.repeat(52));
    console.log(`\n✅ reports/sprint-audit.html`);
    console.log(`📝 reports/sprint-audit.md`);
    console.log(`💡 --baseline to snapshot | --diff to compare\n`);
}

main();
