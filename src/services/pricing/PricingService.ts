import type { ConfiguratorState, PriceBreakdown } from '../../domain';

export interface PricingService {
  getPrice(config: ConfiguratorState, productId: string): Promise<PriceBreakdown>;
}
