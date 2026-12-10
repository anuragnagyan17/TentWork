import type { ConfiguratorState, PriceBreakdown } from './types';
import type { ShopifyCartLinePayload } from '../services/shopify/ShopifyClient';

export type EmbedOutboundMessage =
  | { type: 'tentwork:ready' }
  | { type: 'tentwork:resize'; height: number }
  | { type: 'tentwork:configChanged'; state: ConfiguratorState }
  | { type: 'tentwork:priceChanged'; breakdown: PriceBreakdown }
  | { type: 'tentwork:addedToCart'; payload: ShopifyCartLinePayload };

export type EmbedInboundMessage = {
  type: 'tentwork:setProduct';
  productId: string;
};
