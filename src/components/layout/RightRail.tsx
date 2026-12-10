import { Download, Minus, Pencil, Plus } from 'lucide-react';
import type { ConfiguratorState, PriceBreakdown, ProductDefinition } from '../../domain';
import { formatINR } from '../../services/pdf/generateConfigPdf';

interface RightRailProps {
  product: ProductDefinition;
  state: ConfiguratorState;
  price: PriceBreakdown | null;
  isPricingLoading: boolean;
  pricingError?: string | null;
  isAddingToCart: boolean;
  cartSuccessId?: string | null;
  onEditSection: (sectionId: string) => void;
  onQuantityChange: (qty: number) => void;
  onAddToCart: () => void;
  onDownloadPdf: () => void;
}

function resolveOptionLabel(
  product: ProductDefinition,
  sectionId: string,
  state: ConfiguratorState
): string {
  const section = product.sections.find((s) => s.id === sectionId);
  if (!section) return '—';
  if (section.kind === 'size') {
    return product.sizeVariants.find((v) => v.id === state.sizeId)?.label ?? state.sizeId;
  }
  const selectedId = state.selections[section.id] as string | undefined;
  if (!selectedId) return '—';
  if (section.kind === 'color') {
    return product.colorPalette.find((c) => c.id === selectedId)?.label ?? selectedId;
  }
  const opts = product.materialOptions[section.optionsRef] ?? [];
  return opts.find((o) => o.id === selectedId)?.label ?? selectedId;
}

export function RightRail({
  product,
  state,
  price,
  isPricingLoading,
  pricingError,
  isAddingToCart,
  cartSuccessId,
  onEditSection,
  onQuantityChange,
  onAddToCart,
  onDownloadPdf,
}: RightRailProps) {
  return (
    <aside className="tw-summary-rail">
      <h3 className="tw-summary-title">Your Configuration</h3>

      <ul className="tw-summary-list">
        {product.sections.map((section) => (
          <li key={section.id} className="tw-summary-row">
            <div>
              <span className="tw-summary-label">{section.label}</span>
              <span className="tw-summary-value">
                {resolveOptionLabel(product, section.id, state)}
              </span>
            </div>
            <button
              type="button"
              className="tw-edit-btn"
              aria-label={`Edit ${section.label}`}
              onClick={() => onEditSection(section.id)}
            >
              <Pencil size={13} />
            </button>
          </li>
        ))}
        <li className="tw-summary-row">
          <div>
            <span className="tw-summary-label">Logo &amp; Text</span>
            <span className="tw-summary-value">
              {state.decorations.length > 0
                ? `${state.decorations.length} layer${state.decorations.length > 1 ? 's' : ''}`
                : 'None'}
            </span>
          </div>
          <button
            type="button"
            className="tw-edit-btn"
            aria-label="Edit Logo & Text"
            onClick={() => onEditSection('canopy-outer')}
          >
            <Pencil size={13} />
          </button>
        </li>
      </ul>

      <div className="tw-divider" />

      <div className="tw-price-breakdown">
        {pricingError && <p className="tw-error-text">{pricingError}</p>}

        {isPricingLoading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ height: 14, background: '#EAEAE6', borderRadius: 4, width: '75%' }} />
            <div style={{ height: 14, background: '#EAEAE6', borderRadius: 4, width: '55%' }} />
            <div style={{ height: 20, background: '#EAEAE6', borderRadius: 4, width: '90%' }} />
          </div>
        ) : (
          <>
            {price?.lineItems.map((item) => (
              <div key={item.label} className="tw-price-row">
                <span>{item.label}</span>
                <span>{formatINR(item.amount)}</span>
              </div>
            ))}
            <div className="tw-price-total">
              <span>Total</span>
              <span>{price ? formatINR(price.total) : '—'}</span>
            </div>
          </>
        )}
      </div>

      <div className="tw-qty-row">
        <span>Quantity</span>
        <div className="tw-stepper">
          <button
            type="button"
            aria-label="Decrease quantity"
            onClick={() => onQuantityChange(state.quantity - 1)}
            disabled={state.quantity <= 1}
          >
            <Minus size={14} />
          </button>
          <span>{state.quantity}</span>
          <button
            type="button"
            aria-label="Increase quantity"
            onClick={() => onQuantityChange(state.quantity + 1)}
          >
            <Plus size={14} />
          </button>
        </div>
      </div>

      <div className="tw-cta-stack">
        <button
          type="button"
          className="tw-btn-primary"
          onClick={onAddToCart}
          disabled={isAddingToCart || isPricingLoading || !price}
        >
          {isAddingToCart ? 'Adding…' : 'Add to Cart'}
        </button>
        <button type="button" className="tw-btn-secondary" onClick={onDownloadPdf}>
          <Download size={15} />
          <span>Download PDF Summary</span>
        </button>
      </div>
      {cartSuccessId && (
        <p className="tw-cart-confirm">Added to cart ({cartSuccessId.split('/').pop()})</p>
      )}
    </aside>
  );
}
