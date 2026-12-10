import type { ConfiguratorState } from '../../types';

export function serializeConfig(state: ConfiguratorState): string {
  return JSON.stringify(state, null, 2);
}

export function deserializeConfig(json: string): ConfiguratorState | null {
  try {
    const parsed = JSON.parse(json) as Partial<ConfiguratorState>;
    if (parsed.version !== 1 || !parsed.productId || !parsed.variantId || !parsed.selections) {
      return null;
    }
    return {
      version: 1,
      productId: parsed.productId,
      variantId: parsed.variantId,
      selections: parsed.selections,
      decals: Array.isArray(parsed.decals) ? parsed.decals : [],
      quantity: typeof parsed.quantity === 'number' && parsed.quantity >= 1 ? parsed.quantity : 1,
    };
  } catch {
    return null;
  }
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}
