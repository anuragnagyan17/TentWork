import { create } from 'zustand';
import type {
  ConfiguratorState,
  DecalElement,
  PlacementTransform,
  PriceBreakdown,
  PricingService,
  ProductDefinition,
  ShopifyCartResponse,
  ShopifyService,
} from '../../types';

export type ViewMode = '2d' | '3d';

interface ConfiguratorStore {
  product: ProductDefinition | null;
  state: ConfiguratorState;
  activeSectionId: string;
  viewMode: ViewMode;
  selectedDecalId: string | null;
  price: PriceBreakdown | null;
  isPricingLoading: boolean;
  isAddingToCart: boolean;
  lastCartResponse: ShopifyCartResponse | null;
  cartCount: number;

  initProduct: (product: ProductDefinition, pricingService: PricingService) => void;
  setActiveSectionId: (sectionId: string) => void;
  setViewMode: (mode: ViewMode) => void;
  setSelectedDecalId: (decalId: string | null) => void;
  setSelection: (sectionId: string, choiceId: string, pricingService: PricingService) => void;
  setVariant: (variantId: string, pricingService: PricingService) => void;
  addDecal: (decal: DecalElement, pricingService: PricingService) => void;
  updateDecalTransform: (decalId: string, patch: Partial<PlacementTransform>) => void;
  removeDecal: (decalId: string, pricingService: PricingService) => void;
  setQuantity: (qty: number, pricingService: PricingService) => void;
  reset: (pricingService: PricingService) => void;
  refreshPrice: (pricingService: PricingService) => Promise<void>;
  addToCart: (shopifyService: ShopifyService) => Promise<ShopifyCartResponse | null>;
}

const EMPTY_STATE: ConfiguratorState = {
  version: 1,
  productId: '',
  variantId: '',
  selections: {},
  decals: [],
  quantity: 1,
};

export const useConfiguratorStore = create<ConfiguratorStore>((set, get) => ({
  product: null,
  state: EMPTY_STATE,
  activeSectionId: '',
  viewMode: '3d',
  selectedDecalId: null,
  price: null,
  isPricingLoading: false,
  isAddingToCart: false,
  lastCartResponse: null,
  cartCount: 0,

  initProduct: (product, pricingService) => {
    const initialState: ConfiguratorState = {
      version: 1,
      productId: product.id,
      variantId: product.defaultVariantId,
      selections: { ...product.defaultSelections },
      decals: [],
      quantity: 1,
    };
    set({
      product,
      state: initialState,
      activeSectionId: product.sections[0]?.id ?? '',
      selectedDecalId: null,
      lastCartResponse: null,
    });
    void get().refreshPrice(pricingService);
  },

  setActiveSectionId: (sectionId) => set({ activeSectionId: sectionId }),
  setViewMode: (viewMode) => set({ viewMode }),
  setSelectedDecalId: (selectedDecalId) => set({ selectedDecalId }),

  setSelection: (sectionId, choiceId, pricingService) => {
    const { state } = get();
    const nextState: ConfiguratorState = {
      ...state,
      selections: { ...state.selections, [sectionId]: choiceId },
    };
    set({ state: nextState });
    void get().refreshPrice(pricingService);
  },

  setVariant: (variantId, pricingService) => {
    const { state } = get();
    const nextState: ConfiguratorState = {
      ...state,
      variantId,
      selections: { ...state.selections, size: variantId },
    };
    set({ state: nextState });
    void get().refreshPrice(pricingService);
  },

  addDecal: (decal, pricingService) => {
    const { state } = get();
    const nextState: ConfiguratorState = {
      ...state,
      decals: [...state.decals, decal],
    };
    set({ state: nextState, selectedDecalId: decal.id });
    void get().refreshPrice(pricingService);
  },

  updateDecalTransform: (decalId, patch) => {
    const { state } = get();
    const nextDecals = state.decals.map((d) =>
      d.id === decalId ? { ...d, transform: { ...d.transform, ...patch } } : d
    );
    set({ state: { ...state, decals: nextDecals } });
  },

  removeDecal: (decalId, pricingService) => {
    const { state, selectedDecalId } = get();
    const nextDecals = state.decals.filter((d) => d.id !== decalId);
    set({
      state: { ...state, decals: nextDecals },
      selectedDecalId: selectedDecalId === decalId ? null : selectedDecalId,
    });
    void get().refreshPrice(pricingService);
  },

  setQuantity: (qty, pricingService) => {
    const { state } = get();
    const quantity = Math.max(1, Math.floor(qty));
    set({ state: { ...state, quantity } });
    void get().refreshPrice(pricingService);
  },

  reset: (pricingService) => {
    const { product } = get();
    if (!product) return;
    get().initProduct(product, pricingService);
  },

  refreshPrice: async (pricingService) => {
    const { product, state } = get();
    if (!product) return;
    set({ isPricingLoading: true });
    try {
      const price = await pricingService.getPrice(state, product);
      set({ price, isPricingLoading: false });
    } catch {
      set({ isPricingLoading: false });
    }
  },

  addToCart: async (shopifyService) => {
    const { product, state, price } = get();
    if (!product || !price) return null;
    set({ isAddingToCart: true });
    try {
      const res = await shopifyService.addToCart(state, price, product);
      set((s) => ({
        isAddingToCart: false,
        lastCartResponse: res,
        cartCount: s.cartCount + state.quantity,
      }));
      return res;
    } catch {
      set({ isAddingToCart: false });
      return null;
    }
  },
}));
