import { useEffect, useState } from 'react';
import type { DecorationLayer, ProductDefinition } from '../domain';
import type { PricingService } from '../services/pricing/PricingService';
import type { ShopifyClient } from '../services/shopify/ShopifyClient';
import { generateConfigPdf } from '../services/pdf/generateConfigPdf';
import { useConfiguratorStore } from '../store/configuratorStore';
import { useAddToCart } from './hooks/useAddToCart';
import { usePrice } from './hooks/usePrice';
import { useSection } from './hooks/useSection';
import { TopBar } from '../components/layout/TopBar';
import { LeftRail } from '../components/layout/LeftRail';
import { CenterStage, type StageViewMode } from '../components/layout/CenterStage';
import { RightRail } from '../components/layout/RightRail';
import { MobileAccordion } from '../components/layout/MobileAccordion';

interface ConfiguratorProps {
  product: ProductDefinition;
  initialDecorations?: DecorationLayer[];
  pricingService: PricingService;
  shopifyClient: ShopifyClient;
  embedMode?: boolean;
}

export function Configurator({
  product,
  initialDecorations,
  pricingService,
  shopifyClient,
  embedMode = false,
}: ConfiguratorProps) {
  const initProduct = useConfiguratorStore((s) => s.initProduct);
  const state = useConfiguratorStore((s) => s.state);
  const addDecoration = useConfiguratorStore((s) => s.addDecoration);
  const updateDecorationTransform = useConfiguratorStore((s) => s.updateDecorationTransform);
  const removeDecoration = useConfiguratorStore((s) => s.removeDecoration);
  const setQuantity = useConfiguratorStore((s) => s.setQuantity);
  const reset = useConfiguratorStore((s) => s.reset);

  // Ephemeral UI state only
  const [activeSectionId, setActiveSectionId] = useState<string>(product.sections[0]?.id ?? '');
  const [viewMode, setViewMode] = useState<StageViewMode>('3d');
  const [cartCount, setCartCount] = useState(0);
  const [configurationId] = useState(() =>
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `cfg-${Date.now()}`
  );

  useEffect(() => {
    initProduct(product, initialDecorations);
  }, [product, initialDecorations, initProduct]);

  const { section, options, selectedOptionId, selectOption } = useSection(
    product,
    activeSectionId
  );
  const { breakdown: price, isLoading: isPricingLoading, error: pricingError } = usePrice(
    state,
    pricingService
  );
  const { addToCart, isAdding: isAddingToCart, lastCart } = useAddToCart(product, shopifyClient);

  const outerColorId = state.selections['canopy-outer'] as string | undefined;
  const surfaceColor =
    product.colorPalette.find((c) => c.id === outerColorId)?.value ?? '#1B4332';

  const handleAddToCart = async () => {
    const res = await addToCart(state, price);
    if (res) {
      setCartCount((c) => c + state.quantity);
    }
  };

  const handleDownloadPdf = () => {
    const canvas = document.querySelector<HTMLCanvasElement>('.tw-preview3d-wrap canvas');
    const previewDataUrl = canvas ? canvas.toDataURL('image/png') : null;
    generateConfigPdf({ product, state, price, configurationId, previewDataUrl });
  };

  return (
    <div className="tw-app">
      {!embedMode && (
        <TopBar brandName={product.brandName} productName={product.name} cartCount={cartCount} />
      )}

      <main className="tw-layout">
        <LeftRail
          sections={product.sections}
          activeSectionId={activeSectionId}
          onSelectSection={setActiveSectionId}
          options={options}
          selectedOptionId={selectedOptionId}
          onSelectOption={selectOption}
          decorations={state.decorations}
          onAddDecoration={addDecoration}
          onRemoveDecoration={removeDecoration}
        />

        <CenterStage
          product={product}
          title={section?.label ?? product.name}
          caption={section?.helperText ?? ''}
          viewMode={viewMode}
          onChangeViewMode={setViewMode}
          decorations={state.decorations}
          surfaceColor={surfaceColor}
          onUpdateTransform={updateDecorationTransform}
          onReset={() => reset(initialDecorations)}
        />

        <RightRail
          product={product}
          state={state}
          price={price}
          isPricingLoading={isPricingLoading}
          pricingError={pricingError}
          isAddingToCart={isAddingToCart}
          cartSuccessId={lastCart?.cartId ?? null}
          onEditSection={setActiveSectionId}
          onQuantityChange={setQuantity}
          onAddToCart={handleAddToCart}
          onDownloadPdf={handleDownloadPdf}
        />
      </main>

      <MobileAccordion
        sections={product.sections}
        activeSectionId={activeSectionId}
        onSelectSection={setActiveSectionId}
        options={options}
        selectedOptionId={selectedOptionId}
        onSelectOption={selectOption}
        price={price}
        isPricingLoading={isPricingLoading}
        isAddingToCart={isAddingToCart}
        onAddToCart={handleAddToCart}
        onDownloadPdf={handleDownloadPdf}
      />
    </div>
  );
}
