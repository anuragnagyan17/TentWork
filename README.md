# Tentwork 3D Product Configurator

- **Repository**: `<your-github-repo-url>`
- **Live Demo (Standalone)**: `<your-vercel-or-netlify-url>`
- **Live Embed Target**: `<your-vercel-or-netlify-url>/embed.html?productId=tent`

---

## Architecture Overview

```text
src/
├── domain/          # Strict shared TypeScript types (ProductDefinition, ConfiguratorState, PriceBreakdown, EmbedMessages)
├── store/           # Single-source-of-truth Zustand store (configuratorStore.ts)
├── engine/          # Product-agnostic <Configurator /> + hooks (useSection, usePrice, useAddToCart)
├── products/tent/   # Tentwork ProductDefinition + declarative pricing.rules.ts
├── services/
│   ├── pricing/     # PricingService interface + MockPricingService
│   ├── shopify/     # ShopifyClient interface + MockShopifyClient + webhook-stub.ts
│   └── pdf/         # generateConfigPdf() (jsPDF)
└── components/
    ├── layout/      # Presentational TopBar, LeftRail, CenterStage, RightRail, MobileAccordion
    ├── editor2d/    # Top-down 2D drag/resize/rotate canvas
    └── preview3d/   # Lazy-loaded React Three Fiber 3D scene
```

### Why `ProductDefinition` Makes This Reusable
`<Configurator />` and `src/engine/` contain **zero tent-specific logic**. Every product is a pure data `ProductDefinition` (sections, color palette, material options, size-to-GLB variants, and pricing rule IDs). Adding a second product (such as `src/products/mug/mugDefinition.ts`) requires no engine or layout changes.

### 2D / 3D Single-Source-of-Truth Sync
Both `Editor2DCanvas` and `TentModel` subscribe to `useConfiguratorStore`:
- Colors/finishes mutate `state.selections` and immediately recolor cloned `fabric_Mat`, `Inner_fabric`, and `Metal_mat` materials in 3D.
- `DecorationLayer.transform` (`x`, `y`, `scaleX`, `scaleY`, `rotationDeg` in normalized `0..1` coordinates) drives both the 2D DOM handles and the 3D `THREE.CanvasTexture` composite.

---

## Pricing & Shopify Integration Seams

- **Pricing (`services/pricing/`)**: Components never compute totals inline. `usePrice(config)` debounces changes and calls `PricingService.getPrice(config, productId)`. `MockPricingService` reads from `src/products/tent/pricing.rules.ts` and can be swapped for a real `/api/pricing` microservice or Shopify Function without touching UI code.
- **Shopify (`services/shopify/`)**:
  - **Size** maps to real Shopify `ProductVariant` GIDs (`getVariantForSize`).
  - **Colors, frame finish, and decorations** map to Shopify line item `attributes` (`Size`, `Frame Finish`, `Canopy Color`, `Canopy Inner Color`, `Logo/Text Summary`) plus `_`-prefixed internal properties (`_configurationId`, `_decorationAssetUrls`).
- **PDF & Order Association**: `generateConfigPdf()` embeds the `_configurationId` UUID and a 3D canvas PNG snapshot. Post-checkout, an `orders/create` webhook (`webhook-stub.ts`) reads `_configurationId` from the order line item and attaches the stored JSON + PDF to the Shopify Order.

---

## Embedding (`embed.html` + `public/embed-loader.js`)

Vite builds both `index.html` (standalone) and `embed.html` (full-bleed, `TopBar` hidden). `src/embed.tsx` uses `ResizeObserver` to post `tentwork:resize` to the parent window and validates `event.origin` on inbound `tentwork:setProduct` messages.

---

## Asset Compression & Performance

Compress the raw GLBs (`public/models/*.glb`) into `public/models/compressed/*.glb` before deploying:

```bash
mkdir -p public/models/compressed
npx @gltf-transform/cli optimize public/models/tent-5x5.glb public/models/compressed/tent-5x5.glb --compress draco
npx @gltf-transform/cli optimize public/models/tent-6_5x6_5.glb public/models/compressed/tent-6_5x6_5.glb --compress draco
npx @gltf-transform/cli optimize public/models/tent-8x8.glb public/models/compressed/tent-8x8.glb --compress draco
```

- `Preview3DCanvas` is lazy-loaded via `React.lazy`, splitting `Preview3DCanvas-*.js` (`266.64 kB` gzip) out of the initial bundle.
- `TentModel` debounces offscreen `<canvas>` texture recompositing by `50ms` and disposes cloned geometries/materials on `sizeId` change or unmount.

---

## Known Limitations & Next Steps

- **2D Resize**: Corner handles currently scale uniformly from center (`TODO(v2)` for independent per-axis/corner-anchored resizing).
- **3D Decal Projection**: Uses a planar `CanvasTexture` mapped onto `fabric_Mat` rather than multi-face UV decal projection.
- **Image Uploads**: Stored as local object URLs in v1; production should upload to S3 / Shopify Files and persist public URLs.

---

## Scripts

```bash
npm install
npm test      # Run Vitest unit & sync tests
npm run build # TypeScript check + multi-entry Vite build (index.html + embed.html)
```
