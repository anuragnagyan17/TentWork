import type {
  ConfiguratorState,
  PriceBreakdown,
  ProductDefinition,
  ShopifyCartPayload,
  ShopifyCartResponse,
  ShopifyService,
} from '../../types';

const SHOPIFY_VARIANT_GID_MAP: Record<string, string> = {
  'tent-5x5': 'gid://shopify/ProductVariant/4400100001',
  'tent-6.5x6.5': 'gid://shopify/ProductVariant/4400100002',
  'tent-8x8': 'gid://shopify/ProductVariant/4400100003',
  'mug-11oz': 'gid://shopify/ProductVariant/4400200001',
};

export class MockShopifyService implements ShopifyService {
  async buildCartPayload(
    state: ConfiguratorState,
    price: PriceBreakdown,
    product: ProductDefinition
  ): Promise<ShopifyCartPayload> {
    const decalAssetRefs = state.decals
      .filter((d) => d.kind === 'image' && d.image)
      .map((d) => ({
        decalId: d.id,
        assetId: d.image!.id,
        publicUrl: `https://cdn.tentwork.example/uploads/${d.image!.id}/${encodeURIComponent(d.image!.fileName)}`,
      }));

    const serializedConfig = JSON.stringify({
      ...state,
      decals: state.decals.map((d) => ({
        ...d,
        image: d.image
          ? {
              ...d.image,
              previewUrl:
                decalAssetRefs.find((r) => r.decalId === d.id)?.publicUrl ?? d.image.previewUrl,
            }
          : undefined,
      })),
    });

    const properties = [
      { key: '_product_id', value: product.id },
      { key: '_config_version', value: String(state.version) },
      { key: '_config_json', value: serializedConfig },
      { key: 'Size', value: product.variants.find((v) => v.id === state.variantId)?.label ?? state.variantId },
      ...product.sections
        .filter((s) => state.selections[s.id])
        .map((s) => {
          const choice = s.choices?.find((c) => c.id === state.selections[s.id]);
          return {
            key: s.title,
            value: choice?.label ?? state.selections[s.id],
          };
        }),
      ...(decalAssetRefs.length > 0
        ? [{ key: '_decal_assets', value: JSON.stringify(decalAssetRefs) }]
        : []),
    ];

    return {
      variantId: SHOPIFY_VARIANT_GID_MAP[state.variantId] ?? `gid://shopify/ProductVariant/${state.variantId}`,
      quantity: state.quantity,
      properties,
      decalAssetRefs,
      estimatedTotal: {
        amount: price.grandTotal,
        currency: price.currency,
      },
    };
  }

  async addToCart(
    state: ConfiguratorState,
    price: PriceBreakdown,
    product: ProductDefinition
  ): Promise<ShopifyCartResponse> {
    const payload = await this.buildCartPayload(state, price, product);
    // Simulate Storefront API cartLinesAdd latency
    await new Promise((resolve) => setTimeout(resolve, 180));

    console.info('[MockShopifyService] cartLinesAdd payload:', payload);

    const cartId = `gid://shopify/Cart/${Math.random().toString(36).slice(2, 10)}`;
    return {
      cartId,
      checkoutUrl: `https://tentwork.myshopify.com/cart/c/${cartId.split('/').pop()}`,
      addedAt: new Date().toISOString(),
    };
  }
}

export const shopifyService: ShopifyService = new MockShopifyService();
