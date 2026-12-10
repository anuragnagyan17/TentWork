import { useEffect } from 'react';
import type {
  PricingService,
  ProductDefinition,
  ShopifyCartResponse,
  ShopifyService,
} from '../../types';
import { useConfiguratorStore } from '../store/useConfiguratorStore';
import { ControlRenderer } from './ControlRenderer';
import { SectionNav } from './SectionNav';
import { Stage } from './Stage';
import { SummaryRail } from './SummaryRail';
import { TopBar } from './TopBar';

interface ConfiguratorProps {
  product: ProductDefinition;
  pricingService: PricingService;
  shopifyService: ShopifyService;
  onAddedToCart?: (cart: ShopifyCartResponse) => void;
}

export function Configurator({
  product,
  pricingService,
  shopifyService,
  onAddedToCart,
}: ConfiguratorProps) {
  const initProduct = useConfiguratorStore((s) => s.initProduct);
  const activeSectionId = useConfiguratorStore((s) => s.activeSectionId);

  useEffect(() => {
    initProduct(product, pricingService);
  }, [product, pricingService, initProduct]);

  const activeSection =
    product.sections.find((s) => s.id === activeSectionId) ?? product.sections[0];

  return (
    <div className="tw-app">
      <TopBar brandName={product.brandName} productName={product.name} />

      <main className="tw-layout">
        <aside className="tw-left-rail">
          <SectionNav sections={product.sections} />
          {activeSection && (
            <ControlRenderer section={activeSection} pricingService={pricingService} />
          )}
        </aside>

        <Stage
          product={product}
          activeSection={activeSection}
          pricingService={pricingService}
        />

        <SummaryRail
          product={product}
          pricingService={pricingService}
          shopifyService={shopifyService}
          onAddedToCart={onAddedToCart}
        />
      </main>
    </div>
  );
}
