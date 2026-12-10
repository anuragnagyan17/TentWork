import type { PriceBreakdown } from './pricing';
import type { ShopifyCartResponse } from './shopify';
import type { ConfiguratorState } from './state';

export type EmbedOutboundEvent =
  | { type: 'tentwork:ready'; payload: { productId: string } }
  | { type: 'tentwork:resize'; payload: { height: number } }
  | {
      type: 'tentwork:config_changed';
      payload: { state: ConfiguratorState; price: PriceBreakdown | null };
    }
  | {
      type: 'tentwork:added_to_cart';
      payload: { state: ConfiguratorState; price: PriceBreakdown; cart: ShopifyCartResponse };
    };
