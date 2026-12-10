# Pricing Service

## Architecture

Components never compute prices inline. Instead, the `usePrice(config)` hook in `src/engine/hooks/usePrice.ts` calls an injected `PricingService`:

```ts
export interface PricingService {
  getPrice(config: ConfiguratorState, productId: string): Promise<PriceBreakdown>;
}
```

## Swapping in a Real Backend or Shopify

1. **Dedicated Pricing Microservice**: Implement `PricingService` with a `fetch('/api/pricing', { method: 'POST', body: JSON.stringify({ config, productId }) })` call that returns `PriceBreakdown`.
2. **Shopify Storefront API + Shopify Functions**:
   - Query base variant prices via Storefront GraphQL (`productVariant(id) { price { amount currencyCode } }`).
   - Apply custom print / frame upgrade surcharges via a **Shopify Cart Transform / Discount Function** or a serverless endpoint that validates the serialized `ConfiguratorState` before checkout.
3. Pass the new implementation into `<Configurator pricingService={realPricingService} ... />` — no UI or engine component code needs to change.
