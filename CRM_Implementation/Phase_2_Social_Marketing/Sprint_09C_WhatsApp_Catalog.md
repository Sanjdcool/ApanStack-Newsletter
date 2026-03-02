# Sprint 09C: WhatsApp Catalog Management

> **Phase**: 2 — Social Marketing | **Duration**: 3 days (can run concurrently with Sprint 09B)  
> **Goal**: Enable WhatsApp Commerce by connecting Meta Commerce Manager / Shopify catalogs, syncing products, and sending interactive product messages  
> **Dependency**: Sprint 09 (WhatsApp Cloud API must be connected first)  
> **Key References**:  
> - `Analysis/aisensy_flow_builder_live_analysis_feb15.md` — catalog management screenshots  
> - [WhatsApp Catalog API Docs](https://developers.facebook.com/docs/whatsapp/cloud-api/guides/sell-products-and-services/)  
> - [Meta Commerce Manager API](https://developers.facebook.com/docs/commerce-platform/catalog/)

> **Industry Context**: WhatsApp Catalog is a table-stakes feature for Indian SMB e-commerce.  
> 40M+ monthly catalog interactions globally. 45-60% conversion rates for WhatsApp Commerce in India.  
> All competitors (AiSensy, Interakt, Wati) have catalog management. Not having it = competitive disadvantage.

---

## Industry Research Summary

| Metric | Value | Source |
|--------|-------|--------|
| Monthly catalog interactions | 40M users globally | ycloud.com |
| WA Commerce conversion (India) | 45-60% | quantiqueminds.com |
| Traditional e-commerce conversion | 2-5% | Industry benchmarks |
| Indian buyers researching via WA | 65% | nexmediatech.com |
| Conversational commerce by 2026 | 20% of India e-commerce | Analyst projections |
| Indian businesses on WA Business | 15M+ | bigradar.io |
| WA message open rate | ~98% | chatondesk.com |

### Competitor Feature Matrix

| Feature | AiSensy | Interakt | Wati | **ApnaStack (Sprint 09C)** |
|---------|---------|----------|------|---------------------------|
| Connect Meta Catalog | ✅ | ✅ | ✅ | ✅ Planned |
| Shopify Catalog Sync | ✅ | ✅ (native) | ✅ | ✅ Planned |
| Product Browsing | ✅ | ✅ | ✅ (500 limit) | ✅ Planned |
| Single Product Message | ✅ | ✅ | ✅ | ✅ Planned |
| Multi Product Message | ✅ | ✅ | ✅ | ✅ Planned |
| Cart in Chat | ❌ | ✅ | ✅ | 🔜 Phase 3 |
| Catalog on Business Profile | ✅ | ✅ | ✅ | ✅ Planned |

---

## Sprint Checklist

### Day 1: Connect Catalogue + Meta Commerce Manager Integration

- [ ] **T1.1** Create `Catalog` and `CatalogProduct` Prisma models
- [ ] **T1.2** Build Meta Commerce Manager OAuth connector
  - Facebook Login flow → request `catalog_management` permission
  - Store access token securely (encrypted, per WhatsApp account)
  - Handle token refresh
- [ ] **T1.3** Build Connect Catalogue wizard page
  - Step 1: "Connect your Facebook account" → OAuth redirect → "PENDING" / "CONNECTED" status
  - Step 2: "Choose your Facebook catalogue" → dropdown of available catalogs (via Graph API)
  - Step 3: "Display catalogue on Business profile" → toggle (calls WhatsApp Business Profile API)
  - Quick Guide section with help links
- [ ] **T1.4** Implement catalog sync service
  - `GET /{catalog_id}/products` → sync product data to local DB
  - Handle pagination (Graph API cursor-based)
  - Store: product name, retailer_id, description, price, currency, image_url, availability, link
  - "Sync" button triggers manual re-sync
  - Background job: auto-sync every 6 hours (BullMQ scheduled job)

### Day 2: Manage Catalogues + Products UI

- [ ] **T2.1** Build Manage Catalogues page
  - Table columns: Name, Catalogue Id, Type, Product Count, Status
  - Search bar: "Search by catalogue name"
  - "🔄 Sync" button (teal, top-right) — triggers re-sync from Meta
  - Empty state: "Connect and Setup Meta Catalogue Account to continue! →" (link to Connect Catalogue page)
  - Quick Guide section at top with help links
- [ ] **T2.2** Build Products page
  - Table columns: Product (image + name), Status (active/pending), Price, Created At, Action (view/edit)
  - Search bar: "Search by product name"
  - "🔄 Sync" button — triggers product re-sync
  - Pagination (20 products per page)
  - Empty state: same as Manage Catalogues
  - Quick Guide section at top
- [ ] **T2.3** Build Product Detail modal/drawer
  - Product image gallery, name, description
  - Price, currency, availability status
  - Retailer product ID, link to original listing
  - "Send as Single Product" quick action button
- [ ] **T2.4** Add Shopify catalog connector (optional, can be stub)
  - Shopify OAuth flow → access token
  - Product sync via Shopify Admin API
  - Map Shopify product fields → CatalogProduct model

### Day 3: Catalog Message Types + Flow Builder Integration + Testing

- [ ] **T3.1** Implement WhatsApp Catalog message types (Cloud API)
  - **Single Product Message**: `type: "product"` — sends one product from catalog with CTA button
  - **Multi Product Message**: `type: "product_list"` — sends up to 30 products in sections (max 10 sections, max 30 products)
  - **Catalogue Message**: Opens full catalog view in WhatsApp (Meta-hosted)
- [ ] **T3.2** Build catalog message composer in Inbox
  - Product picker modal: search + select products from connected catalog
  - Preview: shows WhatsApp-style product card preview before sending
  - Section builder for Multi Product: drag products into named sections
- [ ] **T3.3** Wire catalog data into Sprint 09B Flow Builder nodes
  - `CatalogueMessageNode` → select catalog from dropdown
  - `SingleProductNode` → select product from catalog picker
  - `MultiProductNode` → select multiple products, organize into sections
- [ ] **T3.4** Add Flows sidebar navigation items
  - Add "Manage Catalogues", "Products", "Connect Catalogue" to Flow Builder sidebar
  - Route to respective pages
- [ ] **T3.5** Add "Global Attributes" management page (bonus)
  - List all `$variable` names used across flows
  - Show which flows reference each variable
  - Add/edit/delete custom attributes
- [ ] **T3.6** Testing
  - Unit test: catalog sync service (mock Graph API responses)
  - Integration test: connect → sync → browse products flow
  - Integration test: send Single Product message via Cloud API
  - Integration test: send Multi Product message with sections
  - E2E test: Connect Catalogue → Sync → Send product in Inbox

---

## Technical Architecture

### Prisma Schema

```prisma
model Catalog {
  id                String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  orgId             String   @map("org_id") @db.Uuid
  whatsappAccountId String   @map("whatsapp_account_id") @db.Uuid
  
  // Meta Commerce Manager data
  metaCatalogId     String   @map("meta_catalog_id") @db.VarChar(50)
  name              String   @db.VarChar(255)
  type              String   @default("product") @db.VarChar(50)  // product | hotel | flight
  productCount      Int      @default(0) @map("product_count")
  status            CatalogStatus @default(PENDING)
  
  // Connection
  source            String   @default("meta") @db.VarChar(20)  // meta | shopify
  accessToken       String   @map("access_token") @db.Text      // encrypted
  displayOnProfile  Boolean  @default(false) @map("display_on_profile")
  
  // Sync metadata
  lastSyncAt        DateTime? @map("last_sync_at")
  syncStatus        String?   @map("sync_status") @db.VarChar(20)  // syncing | synced | error
  syncError         String?   @map("sync_error") @db.Text
  
  createdAt         DateTime @default(now()) @map("created_at")
  updatedAt         DateTime @updatedAt @map("updated_at")
  
  organization      Organization    @relation(fields: [orgId], references: [id])
  whatsappAccount   WhatsAppAccount @relation(fields: [whatsappAccountId], references: [id])
  products          CatalogProduct[]
  
  @@unique([whatsappAccountId, metaCatalogId])
  @@index([orgId])
  @@map("catalogs")
}

enum CatalogStatus {
  PENDING
  CONNECTED
  SYNCING
  SYNCED
  ERROR
  DISCONNECTED
}

model CatalogProduct {
  id              String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  catalogId       String   @map("catalog_id") @db.Uuid
  orgId           String   @map("org_id") @db.Uuid
  
  // Meta product data
  metaProductId   String   @map("meta_product_id") @db.VarChar(50)
  retailerId      String?  @map("retailer_id") @db.VarChar(100)  // merchant's own product ID
  name            String   @db.VarChar(500)
  description     String?  @db.Text
  price           Decimal? @db.Decimal(12, 2)
  currency        String   @default("INR") @db.VarChar(3)
  imageUrl        String?  @map("image_url") @db.Text
  link            String?  @db.Text                               // product page URL
  availability    String   @default("in stock") @db.VarChar(50)   // in stock | out of stock
  status          String   @default("active") @db.VarChar(20)     // active | pending | rejected
  
  // Category
  category        String?  @db.VarChar(255)
  
  createdAt       DateTime @default(now()) @map("created_at")
  updatedAt       DateTime @updatedAt @map("updated_at")
  
  catalog         Catalog @relation(fields: [catalogId], references: [id], onDelete: Cascade)
  
  @@unique([catalogId, metaProductId])
  @@index([catalogId])
  @@index([orgId])
  @@map("catalog_products")
}
```

### TypeScript Interfaces

```typescript
// Catalog message types for WhatsApp Cloud API
interface SingleProductMessage {
  type: 'product';
  product: {
    catalog_id: string;
    product_retailer_id: string;
  };
  body?: { text: string };
  footer?: { text: string };
}

interface MultiProductMessage {
  type: 'product_list';
  header: { type: 'text'; text: string };
  body: { text: string };
  footer?: { text: string };
  action: {
    catalog_id: string;
    sections: Array<{
      title: string;
      product_items: Array<{
        product_retailer_id: string;
      }>;
    }>;
  };
}

interface CatalogueMessage {
  type: 'catalog_message';
  body: { text: string };
  footer?: { text: string };
  action: {
    name: 'catalog_message';
    parameters?: {
      thumbnail_product_retailer_id?: string; // featured product
    };
  };
}

// Connect Catalogue wizard state
interface CatalogConnectionState {
  step: 'connect' | 'select' | 'configure';
  facebookStatus: 'PENDING' | 'CONNECTED';
  accessToken?: string;
  availableCatalogs: Array<{ id: string; name: string; product_count: number }>;
  selectedCatalogId?: string;
  displayOnProfile: boolean;
}
```

### API Endpoints (8 new)

| Method | Endpoint | Purpose | Auth |
|--------|----------|---------|------|
| `GET` | `/api/v1/catalogs` | List connected catalogs | RBAC: MEMBER+ |
| `POST` | `/api/v1/catalogs/connect/meta` | Initiate Meta Commerce Manager OAuth | RBAC: ADMIN+ |
| `POST` | `/api/v1/catalogs/connect/meta/callback` | OAuth callback from Meta | RBAC: ADMIN+ |
| `POST` | `/api/v1/catalogs/connect/shopify` | Connect Shopify catalog | RBAC: ADMIN+ |
| `POST` | `/api/v1/catalogs/:id/sync` | Trigger manual catalog sync | RBAC: ADMIN+ |
| `PATCH` | `/api/v1/catalogs/:id/settings` | Update catalog settings (display on profile, etc.) | RBAC: ADMIN+ |
| `GET` | `/api/v1/catalogs/:id/products` | List products (paginated, searchable) | RBAC: MEMBER+ |
| `GET` | `/api/v1/catalogs/:id/products/:productId` | Get single product detail | RBAC: MEMBER+ |

### Frontend File Structure

```
src/app/components/catalog/
├── CatalogLayout.tsx              # Sidebar + content area layout (wraps all catalog pages)
├── ManageCataloguesPage.tsx       # Catalog list table
├── ProductsPage.tsx               # Product list table
├── ProductDetailDrawer.tsx        # Product detail side drawer
├── ConnectCataloguePage.tsx       # Multi-step connection wizard
├── CatalogQuickGuide.tsx          # Reusable Quick Guide component
├── ProductPicker.tsx              # Modal for selecting products (used in Inbox + Flow Builder)
├── CatalogMessageComposer.tsx     # Single/Multi/Full catalog message builder
├── MultiProductSectionBuilder.tsx # Drag products into named sections
└── hooks/
    ├── useCatalogs.ts             # Fetch/sync/manage catalog state
    ├── useProducts.ts             # Fetch/search/paginate products
    └── useCatalogMessages.ts      # Compose + send catalog messages
```

---

## Acceptance Criteria

| # | Criteria | Test Method |
|:-:|---------|-------------|
| AC1 | User can connect Meta Commerce Manager via OAuth | E2E test |
| AC2 | Connected catalog shows in Manage Catalogues with correct product count | Integration test |
| AC3 | Products page lists all synced products with images, prices, status | Integration test |
| AC4 | "Sync" button refreshes product data from Meta | Integration test |
| AC5 | User can send Single Product message in Inbox conversation | E2E test |
| AC6 | User can send Multi Product message with sections in Inbox | E2E test |
| AC7 | Catalog message nodes in Flow Builder can select from connected catalogs | Integration test |
| AC8 | Display on Business Profile toggle works | API test |
| AC9 | Auto-sync runs every 6 hours via background job | Unit test |
| AC10 | Empty state shows "Connect and Setup Meta Catalogue Account" when no catalog connected | UI test |

---

## Sprint Metrics

| Metric | Value |
|--------|-------|
| Duration | 3 days |
| New files | ~12 |
| New DB tables | 2 (Catalog, CatalogProduct) |
| New API endpoints | 8 |
| New UI components | 9 pages/components + 3 hooks |
| Lines estimated | ~2,500 |
| Tests | ~8 (unit + integration + E2E) |

---

## Cross-References

- **Sprint 09** T1.2: WhatsApp Cloud API client (dependency — must be working before catalog messages)
- **Sprint 09** T2.x: Template management (catalog messages use same Cloud API send pipeline)
- **Sprint 09B** T3.6: CatalogueMessage/SingleProduct/MultiProduct node types (consume catalog data from this sprint)
- **Sprint 09B** T3.8: Catalog Management sidebar items (routes to pages built in this sprint)
- **Analysis**: `Analysis/aisensy_flow_builder_live_analysis_feb15.md` — AiSensy catalog screenshots and UX patterns

---

## Extraction Source Map

| Feature | Source | License | Extraction Level |
|---------|--------|---------|-----------------|
| Catalog management UI patterns | AiSensy (commercial) | Study only | Design reference |
| Meta Commerce Manager API | Meta Graph API docs (public) | API usage | Official docs |
| Shopify Admin API | Shopify docs (public) | API usage | Official docs |
| WhatsApp Catalog message types | WA Cloud API docs (public) | API usage | Official docs |
| Product browsing patterns | AiSensy screenshots | Study only | UX reference |

> **AGPL/FSL Code**: None used. All code is original, API integrations follow official documentation.
