import { useEffect, useState } from 'react';
import type { PriceBreakdown, ProductDefinition } from '../../domain';
import type { PricingService } from '../../services/pricing/PricingService';
import { useConfiguratorStore } from '../../store/configuratorStore';

export function usePricing(product: ProductDefinition, pricingService: PricingService) {
  const state = useConfiguratorStore((s) => s.state);
  const [price, setPrice] = useState<PriceBreakdown | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!state.productId) return;
    let cancelled = false;
    setIsLoading(true);
    pricingService
      .getPrice(state, product.id)
      .then((res) => {
        if (!cancelled) {
          setPrice(res);
          setIsLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [state, product, pricingService]);

  return { price, isLoading };
}
