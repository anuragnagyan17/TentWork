import { create } from 'zustand';
import type {
  ConfiguratorState,
  DecorationLayer,
  ProductDefinition,
  Transform2D,
} from '../domain';

interface ConfiguratorStore {
  product: ProductDefinition | null;
  state: ConfiguratorState;

  initProduct: (product: ProductDefinition, initialDecorations?: DecorationLayer[]) => void;
  setSizeVariant: (sizeId: string) => void;
  setSelection: (sectionId: string, optionId: string | string[]) => void;
  addDecoration: (layer: DecorationLayer) => void;
  updateDecorationTransform: (id: string, partial: Partial<Transform2D>) => void;
  removeDecoration: (id: string) => void;
  setQuantity: (quantity: number) => void;
  reset: (initialDecorations?: DecorationLayer[]) => void;
}

const EMPTY_STATE: ConfiguratorState = {
  version: 1,
  productId: '',
  sizeId: '',
  selections: {},
  decorations: [],
  quantity: 1,
};

export const useConfiguratorStore = create<ConfiguratorStore>((set, get) => ({
  product: null,
  state: EMPTY_STATE,

  initProduct: (product, initialDecorations = []) => {
    set({
      product,
      state: {
        version: 1,
        productId: product.id,
        sizeId: product.defaultSizeId,
        selections: { ...product.defaultSelections },
        decorations: initialDecorations,
        quantity: 1,
      },
    });
  },

  setSizeVariant: (sizeId) => {
    set((s) => ({
      state: {
        ...s.state,
        sizeId,
        selections: { ...s.state.selections, size: sizeId },
      },
    }));
  },

  setSelection: (sectionId, optionId) => {
    set((s) => ({
      state: {
        ...s.state,
        selections: { ...s.state.selections, [sectionId]: optionId },
      },
    }));
  },

  addDecoration: (layer) => {
    set((s) => ({
      state: {
        ...s.state,
        decorations: [...s.state.decorations, layer],
      },
    }));
  },

  updateDecorationTransform: (id, partial) => {
    set((s) => ({
      state: {
        ...s.state,
        decorations: s.state.decorations.map((d) =>
          d.id === id ? { ...d, transform: { ...d.transform, ...partial } } : d
        ),
      },
    }));
  },

  removeDecoration: (id) => {
    set((s) => ({
      state: {
        ...s.state,
        decorations: s.state.decorations.filter((d) => d.id !== id),
      },
    }));
  },

  setQuantity: (quantity) => {
    set((s) => ({
      state: {
        ...s.state,
        quantity: Math.max(1, Math.floor(quantity)),
      },
    }));
  },

  reset: (initialDecorations = []) => {
    const { product } = get();
    if (!product) return;
    get().initProduct(product, initialDecorations);
  },
}));
