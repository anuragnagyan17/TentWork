import type { ProductDefinition } from '../../types';

/**
 * Minimal stub ProductDefinition to demonstrate that the configurator engine
 * is product-agnostic and can render another product without engine changes.
 */
export const mugProductDefinition: ProductDefinition = {
  id: 'ceramic-mug',
  brandName: 'Tentwork Merch',
  name: 'Custom Studio Mug',
  currency: 'INR',
  defaultVariantId: 'mug-11oz',
  variants: [
    {
      id: 'mug-11oz',
      label: '11 oz Standard',
      dimensionsLabel: '11 oz',
      glbUrl: '/models/mug_stub.glb',
      rootNodeName: 'MUG_ROOT',
      materialMap: {
        body: 'Ceramic_Mat',
      },
      decalTargetMesh: 'mug_body',
    },
  ],
  sections: [
    {
      id: 'body-color',
      title: 'Glaze Color',
      helperText: 'Select ceramic glaze color and add a custom emblem.',
      controlType: 'color-swatch',
      materialSlot: 'body',
      choices: [
        { id: 'white', label: 'Arctic White', value: '#FFFFFF' },
        { id: 'forest', label: 'Forest Green', value: '#1B4332' },
        { id: 'black', label: 'Matte Black', value: '#1A1A1A' },
      ],
      decalConfig: {
        maxFileSizeBytes: 5 * 1024 * 1024,
        acceptedMimeTypes: ['image/png', 'image/svg+xml'],
        allowText: true,
        availableFonts: ['Inter', 'Georgia'],
      },
    },
  ],
  defaultSelections: {
    'body-color': 'white',
  },
};
