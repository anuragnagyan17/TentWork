import { TENT_PRICING_RULES } from '../../products/tent/pricing.rules';
import type {
  ShopifyCartLinePayload,
  ShopifyCartLineResult,
  ShopifyClient,
  ShopifyVariantInfo,
} from './ShopifyClient';

/**
 * In production, these GIDs are real synced Shopify ProductVariant IDs — one per size.
 * Size is modeled as a Shopify Variant because it maps to distinct physical SKUs/shipping
 * weights, whereas colors, frame finishes, and custom logos/text are modeled as
 * line item attributes (properties) because Shopify variant combinations cannot scale
 * to "any color × any logo × any text".
 */
const SIZE_VARIANT_GIDS: Record<string, string> = {
  'tent-5x5': 'gid://shopify/ProductVariant/4400100001',
  'tent-6.5x6.5': 'gid://shopify/ProductVariant/4400100002',
  'tent-8x8': 'gid://shopify/ProductVariant/4400100003',
};

export class MockShopifyClient implements ShopifyClient {
  async getVariantForSize(sizeId: string): Promise<ShopifyVariantInfo> {
    await new Promise((resolve) => setTimeout(resolve, 60));
    return {
      variantId: SIZE_VARIANT_GIDS[sizeId] ?? `gid://shopify/ProductVariant/${sizeId}`,
      price: TENT_PRICING_RULES.sizeBasePrices[sizeId] ?? 0,
    };
  }

  async createCartLine(payload: ShopifyCartLinePayload): Promise<ShopifyCartLineResult> {
    await new Promise((resolve) => setTimeout(resolve, 160));
    console.info('[MockShopifyClient] cartLinesAdd payload:', payload);

    const id = Math.random().toString(36).slice(2, 10);
    return {
      cartId: `gid://shopify/Cart/${id}`,
      checkoutUrl: `https://tentwork.myshopify.com/cart/c/${id}`,
    };
  }
}

export const shopifyClient: ShopifyClient = new MockShopifyClient();
