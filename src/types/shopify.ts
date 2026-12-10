import type { PriceBreakdown } from './pricing';
import type { ProductDefinition } from './product';
import type { ConfiguratorState } from './state';

export interface ShopifyLineItemProperty {
  key: string;
  value: string;
}

export interface ShopifyCartPayload {
  variantId: string;
  quantity: number;
  /** Serialized ConfiguratorState + decal asset references */
  properties: ShopifyLineItemProperty[];
  /** Public URLs or upload IDs for custom decal assets */
  decalAssetRefs: Array<{
    decalId: string;
    assetId: string;
    publicUrl: string;
  }>;
  estimatedTotal: {
    amount: number;
    currency: 'INR';
  };
}

export interface ShopifyCartResponse {
  cartId: string;
  checkoutUrl: string;
  addedAt: string;
}

export interface ShopifyService {
  addToCart(
    state: ConfiguratorState,
    price: PriceBreakdown,
    product: ProductDefinition
  ): Promise<ShopifyCartResponse>;
  buildCartPayload(
    state: ConfiguratorState,
    price: PriceBreakdown,
    product: ProductDefinition
  ): Promise<ShopifyCartPayload>;
}
