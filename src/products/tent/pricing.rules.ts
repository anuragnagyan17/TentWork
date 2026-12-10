export interface PricingRuleSet {
  sizeBasePrices: Record<string, number>;
  frameUpgrades: Record<string, { label: string; amount: number }>;
  /**
   * Custom print pricing rule:
   * Flat ₹2,800 fee whenever at least one decoration layer (logo or text) is present.
   */
  customPrintFlatFee: number;
}

export const TENT_PRICING_RULES: PricingRuleSet = {
  sizeBasePrices: {
    'tent-5x5': 36000,
    'tent-6.5x6.5': 42000,
    'tent-8x8': 51000,
  },
  frameUpgrades: {
    'powder-coated-charcoal': { label: 'Powder-coated charcoal', amount: 0 },
    'raw-aluminum': { label: 'Raw aluminum', amount: 1200 },
    'matte-black': { label: 'Matte black', amount: 3500 },
  },
  customPrintFlatFee: 2800,
};

export const PRICING_RULES_BY_PRODUCT: Record<string, PricingRuleSet> = {
  'custom-popup-tent': TENT_PRICING_RULES,
};
