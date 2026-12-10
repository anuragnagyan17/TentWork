import type { ProductDefinition } from './product';
import type { ConfiguratorState } from './state';

export interface PriceLineItem {
  code: string;
  label: string;
  amount: number;
}

export interface PriceBreakdown {
  currency: 'INR';
  basePrice: number;
  upgrades: PriceLineItem[];
  unitTotal: number;
  quantity: number;
  grandTotal: number;
}

export interface PricingService {
  getPrice(state: ConfiguratorState, product: ProductDefinition): Promise<PriceBreakdown>;
}
