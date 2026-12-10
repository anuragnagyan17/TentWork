import { useEffect, useState } from 'react';
import type { ConfiguratorState, PriceBreakdown } from '../../domain';
import type { PricingService } from '../../services/pricing/PricingService';

export interface UsePriceResult {
  breakdown: PriceBreakdown | null;
  isLoading: boolean;
  error: string | null;
}

export function usePrice(
  config: ConfiguratorState,
  pricingService: PricingService,
  debounceMs = 150
): UsePriceResult {
  const [breakdown, setBreakdown] = useState<PriceBreakdown | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!config.productId) return;
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    const timer = setTimeout(() => {
      pricingService
        .getPrice(config, config.productId)
        .then((res) => {
          if (!cancelled) {
            setBreakdown(res);
            setIsLoading(false);
          }
        })
        .catch((err: unknown) => {
          if (!cancelled) {
            setError(err instanceof Error ? err.message : 'Failed to calculate price');
            setIsLoading(false);
          }
        });
    }, debounceMs);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [config, pricingService, debounceMs]);

  return { breakdown, isLoading, error };
}
