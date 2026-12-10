import type { ConfiguratorState, PriceBreakdown, PriceLineItem } from '../../domain';
import { PRICING_RULES_BY_PRODUCT, type PricingRuleSet } from '../../products/tent/pricing.rules';
import type { PricingService } from './PricingService';

export interface MockPricingOptions {
  minDelayMs?: number;
  maxDelayMs?: number;
  /** Probability (0..1) of simulating a transient network failure; 0 by default */
  failureRate?: number;
  rulesByProduct?: Record<string, PricingRuleSet>;
}

export class MockPricingService implements PricingService {
  private readonly minDelayMs: number;
  private readonly maxDelayMs: number;
  private readonly failureRate: number;
  private readonly rulesByProduct: Record<string, PricingRuleSet>;

  constructor(options: MockPricingOptions = {}) {
    this.minDelayMs = options.minDelayMs ?? 150;
    this.maxDelayMs = options.maxDelayMs ?? 350;
    this.failureRate = options.failureRate ?? 0;
    this.rulesByProduct = options.rulesByProduct ?? PRICING_RULES_BY_PRODUCT;
  }

  async getPrice(config: ConfiguratorState, productId: string): Promise<PriceBreakdown> {
    const delay =
      this.minDelayMs + Math.random() * Math.max(0, this.maxDelayMs - this.minDelayMs);
    await new Promise((resolve) => setTimeout(resolve, delay));

    if (this.failureRate > 0 && Math.random() < this.failureRate) {
      throw new Error('Pricing service temporarily unavailable. Please try again.');
    }

    const rules = this.rulesByProduct[productId];
    if (!rules) {
      throw new Error(`No pricing rules registered for product "${productId}".`);
    }

    const basePrice = rules.sizeBasePrices[config.sizeId] ?? 0;
    const lineItems: PriceLineItem[] = [{ label: 'Base price', amount: basePrice }];

    const frameId = config.selections['frame'] as string | undefined;
    const frameRule = frameId ? rules.frameUpgrades[frameId] : undefined;
    if (frameRule && frameRule.amount > 0) {
      lineItems.push({
        label: `Frame upgrade (${frameRule.label})`,
        amount: frameRule.amount,
      });
    }

    if (config.decorations.length > 0 && rules.customPrintFlatFee > 0) {
      lineItems.push({
        label: 'Custom print',
        amount: rules.customPrintFlatFee,
      });
    }

    const unitSubtotal = lineItems.reduce((sum, item) => sum + item.amount, 0);
    const total = unitSubtotal * Math.max(1, config.quantity);

    return {
      lineItems,
      total,
      currency: 'INR',
    };
  }
}

export const pricingService: PricingService = new MockPricingService();
