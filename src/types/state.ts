export interface PlacementTransform {
  /** Normalized center coordinates on the 2D surface (0..1, 0.5 = center) */
  x: number;
  y: number;
  /** Normalized width & height relative to the 2D surface (0..1) */
  width: number;
  height: number;
  /** Rotation in degrees (-180..180) */
  rotation: number;
}

export interface UploadedImageAsset {
  id: string;
  fileName: string;
  mimeType: 'image/png' | 'image/svg+xml';
  fileSizeBytes: number;
  /** Object URL or data URL for local preview; replaced/mapped to public URL on export */
  previewUrl: string;
}

export interface TextSpec {
  content: string;
  fontFamily: string;
  fontSize: number;
  color: string;
}

export interface DecalElement {
  id: string;
  kind: 'image' | 'text';
  image?: UploadedImageAsset;
  text?: TextSpec;
  transform: PlacementTransform;
}

export interface ConfiguratorState {
  /** Schema version for safe JSON serialization & future migrations */
  version: 1;
  productId: string;
  variantId: string;
  /** Keyed by ConfigurableSection.id -> OptionChoice.id */
  selections: Record<string, string>;
  /** Custom logo/text elements placed on the 2D surface */
  decals: DecalElement[];
  quantity: number;
}
