export type SectionControlType = 'color-swatch' | 'decal-editor' | 'variant-select';

export interface OptionChoice {
  id: string;
  label: string;
  /** Hex color for swatches, or texture/finish identifier */
  value: string;
  /** Optional metadata (e.g., finish roughness/metalness hints for 3D) */
  meta?: Record<string, string | number | boolean>;
  /** Optional price delta hint for display; authoritative total always comes from PricingService */
  priceDelta?: number;
}

export interface ModelVariant {
  id: string;
  label: string;
  dimensionsLabel: string;
  glbUrl: string;
  rootNodeName: string;
  /** Maps semantic material slots (e.g. 'outer', 'inner', 'frame') to GLB material names */
  materialMap: Record<string, string>;
  /** Target mesh/surface name where 2D decals are projected in 3D */
  decalTargetMesh: string;
}

export interface ConfigurableSection {
  id: string;
  title: string;
  helperText?: string;
  controlType: SectionControlType;
  /** Semantic material slot this section mutates (e.g. 'outer' -> fabric_Mat) */
  materialSlot?: string;
  /** Available choices for 'color-swatch' or 'variant-select' */
  choices?: OptionChoice[];
  /** Constraints for 'decal-editor' */
  decalConfig?: {
    maxFileSizeBytes: number;
    acceptedMimeTypes: string[];
    allowText: boolean;
    availableFonts: string[];
  };
}

export interface ProductDefinition {
  id: string;
  brandName: string;
  name: string;
  currency: 'INR';
  defaultVariantId: string;
  variants: ModelVariant[];
  sections: ConfigurableSection[];
  /** Initial selections keyed by sectionId */
  defaultSelections: Record<string, string>;
}
