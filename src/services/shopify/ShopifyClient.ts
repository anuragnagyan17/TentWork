export interface ShopifyCartAttribute {
  key: string;
  value: string;
}

export interface ShopifyCartLinePayload {
  merchandiseId: string;
  quantity: number;
  attributes: ShopifyCartAttribute[];
}

export interface ShopifyVariantInfo {
  variantId: string;
  price: number;
}

export interface ShopifyCartLineResult {
  cartId: string;
  checkoutUrl: string;
}

export interface ShopifyClient {
  getVariantForSize(sizeId: string): Promise<ShopifyVariantInfo>;
  createCartLine(payload: ShopifyCartLinePayload): Promise<ShopifyCartLineResult>;
}
