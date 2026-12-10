export type CurrencyCode = 'INR';

export type SectionKind = 'color' | 'decoration' | 'material' | 'size';

export interface Transform2D {
  x: number;
  y: number;
  scaleX: number;
  scaleY: number;
  rotationDeg: number;
}

export interface DecorationLayer {
  id: string;
  kind: 'logo' | 'text';
  zIndex: number;
  transform: Transform2D;
  imageUrl?: string;
  fileName?: string;
  text?: string;
  fontFamily?: string;
  fontSizePx?: number;
  color?: string;
}

export interface OptionChoice {
  id: string;
  label: string;
  value: string;
  priceDelta?: number;
  meta?: Record<string, string | number | boolean>;
}

export interface ConfigurableSection {
  id: string;
  label: string;
  icon: string;
  kind: SectionKind;
  optionsRef: string;
  targetMaterial?: string;
  helperText?: string;
}

export interface SizeVariant {
  id: string;
  label: string;
  modelUrl: string;
  basePrice: number;
  rootNodeName?: string;
}

export interface ProductDefinition {
  id: string;
  brandName: string;
  name: string;
  sections: ConfigurableSection[];
  sizeVariants: SizeVariant[];
  colorPalette: OptionChoice[];
  materialOptions: Record<string, OptionChoice[]>;
  defaultSelections: Record<string, string | string[]>;
  defaultSizeId: string;
  pricingRuleIds: string[];
}

export interface ConfiguratorState {
  version: 1;
  productId: string;
  sizeId: string;
  selections: Record<string, string | string[]>;
  decorations: DecorationLayer[];
  quantity: number;
}

export interface PriceLineItem {
  label: string;
  amount: number;
}

export interface PriceBreakdown {
  lineItems: PriceLineItem[];
  total: number;
  currency: CurrencyCode;
}

export interface ShopifyCartPayload {
  variantId: string;
  quantity: number;
  properties: Array<{ key: string; value: string }>;
  decalAssetRefs: Array<{
    layerId: string;
    publicUrl: string;
  }>;
  estimatedTotal: {
    amount: number;
    currency: CurrencyCode;
  };
}
