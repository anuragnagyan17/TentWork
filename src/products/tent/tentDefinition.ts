import type { DecorationLayer, OptionChoice, ProductDefinition } from '../../domain';

export const TENT_COLOR_PALETTE: OptionChoice[] = [
  { id: 'arctic-white', label: 'Arctic White', value: '#FFFFFF' },
  { id: 'stone', label: 'Stone', value: '#E7E2D8' },
  { id: 'forest-green', label: 'Forest Green', value: '#1B4332' },
  { id: 'navy', label: 'Navy', value: '#1D3461' },
  { id: 'terracotta', label: 'Terracotta', value: '#C1502E' },
  { id: 'mustard', label: 'Mustard', value: '#E8B339' },
  { id: 'sage', label: 'Sage', value: '#8A9A8B' },
  { id: 'black', label: 'Black', value: '#1A1A1A' },
];

export const TENT_FRAME_FINISHES: OptionChoice[] = [
  {
    id: 'powder-coated-charcoal',
    label: 'Powder-coated charcoal',
    value: '#36393D',
    priceDelta: 0,
  },
  {
    id: 'raw-aluminum',
    label: 'Raw aluminum',
    value: '#C8CCD0',
    priceDelta: 0,
  },
  {
    id: 'matte-black',
    label: 'Matte black',
    value: '#1A1A1A',
    priceDelta: 3500,
  },
];

export const TENT_PLACEHOLDER_DECORATIONS: DecorationLayer[] = [
  {
    id: 'placeholder-logo-1',
    kind: 'logo',
    zIndex: 1,
    fileName: 'brand-mark.svg',
    imageUrl: '',
    transform: { x: 0.5, y: 0.42, scaleX: 0.25, scaleY: 0.25, rotationDeg: 0 },
  },
  {
    id: 'placeholder-text-1',
    kind: 'text',
    zIndex: 2,
    text: 'TENTWORK',
    fontFamily: 'Inter',
    fontSizePx: 28,
    color: '#FFFFFF',
    transform: { x: 0.5, y: 0.65, scaleX: 0.35, scaleY: 0.12, rotationDeg: 0 },
  },
];

export const tentProductDefinition: ProductDefinition = {
  id: 'custom-popup-tent',
  brandName: 'Tentwork',
  name: 'Custom Pop-Up Event Tent',
  sections: [
    {
      id: 'canopy-outer',
      label: 'Canopy – Outer',
      icon: 'palette',
      kind: 'color',
      optionsRef: 'colorPalette',
      targetMaterial: 'fabric_Mat',
      helperText: 'Choose the outer canopy color and customize logo or text placement.',
    },
    {
      id: 'canopy-inner',
      label: 'Canopy – Inner',
      icon: 'layers',
      kind: 'color',
      optionsRef: 'colorPalette',
      targetMaterial: 'Inner_fabric',
      helperText: 'Select the underside fabric color visible from beneath the tent.',
    },
    {
      id: 'frame',
      label: 'Frame',
      icon: 'wrench',
      kind: 'material',
      optionsRef: 'frameFinishes',
      targetMaterial: 'Metal_mat',
      helperText: 'Select the structural leg and folding mechanism finish.',
    },
    {
      id: 'size',
      label: 'Size',
      icon: 'maximize',
      kind: 'size',
      optionsRef: 'sizeVariants',
      helperText: 'Swap tent footprint size while keeping all other customizations.',
    },
  ],
  sizeVariants: [
    {
      id: 'tent-5x5',
      label: "Small (5' × 5')",
      modelUrl: '/models/compressed/tent-5x5.glb',
      basePrice: 36000,
      rootNodeName: 'TENT_5_5',
    },
    {
      id: 'tent-6.5x6.5',
      label: "Medium (6.5' × 6.5')",
      modelUrl: '/models/compressed/tent-6_5x6_5.glb',
      basePrice: 42000,
      rootNodeName: 'TENT_6_5_6_5',
    },
    {
      id: 'tent-8x8',
      label: "Large (8' × 8')",
      modelUrl: '/models/compressed/tent-8x8.glb',
      basePrice: 51000,
      rootNodeName: 'Tent_8_8',
    },
  ],
  colorPalette: TENT_COLOR_PALETTE,
  materialOptions: {
    frameFinishes: TENT_FRAME_FINISHES,
  },
  defaultSelections: {
    'canopy-outer': 'forest-green',
    'canopy-inner': 'arctic-white',
    frame: 'powder-coated-charcoal',
    size: 'tent-6.5x6.5',
  },
  defaultSizeId: 'tent-6.5x6.5',
  pricingRuleIds: ['tent-base', 'frame-upgrade', 'custom-print-flat'],
};
