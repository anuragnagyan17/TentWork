import { Configurator } from './engine/Configurator';
import {
  TENT_PLACEHOLDER_DECORATIONS,
  tentProductDefinition,
} from './products/tent/tentDefinition';
import { pricingService } from './services/pricing/MockPricingService';
import { shopifyClient } from './services/shopify/MockShopifyClient';

export function App() {
  return (
    <Configurator
      product={tentProductDefinition}
      initialDecorations={TENT_PLACEHOLDER_DECORATIONS}
      pricingService={pricingService}
      shopifyClient={shopifyClient}
    />
  );
}

export default App;
