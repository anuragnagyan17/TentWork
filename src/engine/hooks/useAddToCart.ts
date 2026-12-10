import { useState } from 'react';
import type { ConfiguratorState, PriceBreakdown, ProductDefinition } from '../../domain';
import type { ShopifyCartLineResult, ShopifyClient } from '../../services/shopify/ShopifyClient';

export function useAddToCart(
  product: ProductDefinition,
  shopifyClient: ShopifyClient
) {
  const [isAdding, setIsAdding] = useState(false);
  const [lastCart, setLastCart] = useState<ShopifyCartLineResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const addToCart = async (
    state: ConfiguratorState,
    breakdown: PriceBreakdown | null
  ): Promise<ShopifyCartLineResult | null> => {
    if (!breakdown) return null;
    setIsAdding(true);
    setError(null);

    try {
      const { variantId } = await shopifyClient.getVariantForSize(state.sizeId);

      const configurationId =
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `cfg-${Date.now()}`;

      const sizeLabel =
        product.sizeVariants.find((v) => v.id === state.sizeId)?.label ?? state.sizeId;
      const outerColorLabel =
        product.colorPalette.find((c) => c.id === state.selections['canopy-outer'])?.label ??
        String(state.selections['canopy-outer'] ?? '');
      const innerColorLabel =
        product.colorPalette.find((c) => c.id === state.selections['canopy-inner'])?.label ??
        String(state.selections['canopy-inner'] ?? '');
      const frameLabel =
        product.materialOptions.frameFinishes?.find((f) => f.id === state.selections['frame'])
          ?.label ?? String(state.selections['frame'] ?? '');

      const decorationSummary =
        state.decorations.length > 0
          ? state.decorations
              .map((d) => (d.kind === 'logo' ? d.fileName ?? 'Logo' : `"${d.text}"`))
              .join(', ')
          : 'None';

      const assetUrls = state.decorations
        .filter((d) => d.kind === 'logo' && d.imageUrl)
        .map((d) => d.imageUrl!);

      const result = await shopifyClient.createCartLine({
        merchandiseId: variantId,
        quantity: state.quantity,
        attributes: [
          // Internal keys prefixed with _ (hidden from Shopify cart UI)
          { key: '_configurationId', value: configurationId },
          { key: '_configVersion', value: String(state.version) },
          { key: '_decorationAssetUrls', value: JSON.stringify(assetUrls) },
          // Customer-facing keys
          { key: 'Size', value: sizeLabel },
          { key: 'Frame Finish', value: frameLabel },
          { key: 'Canopy Color', value: outerColorLabel },
          { key: 'Canopy Inner Color', value: innerColorLabel },
          { key: 'Logo/Text Summary', value: decorationSummary },
        ],
      });

      setLastCart(result);
      return result;
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to add to cart');
      return null;
    } finally {
      setIsAdding(false);
    }
  };

  return { addToCart, isAdding, lastCart, error };
}
