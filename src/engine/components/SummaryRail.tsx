import { Download, Minus, Pencil, Plus } from 'lucide-react';
import type { PricingService, ProductDefinition, ShopifyCartResponse, ShopifyService } from '../../types';
import { useConfiguratorStore } from '../store/useConfiguratorStore';
import { downloadPdfSummary } from '../utils/pdfSummary';
import { formatINR } from '../utils/serialization';

interface SummaryRailProps {
  product: ProductDefinition;
  pricingService: PricingService;
  shopifyService: ShopifyService;
  onAddedToCart?: (cart: ShopifyCartResponse) => void;
}

export function SummaryRail({
  product,
  pricingService,
  shopifyService,
  onAddedToCart,
}: SummaryRailProps) {
  const state = useConfiguratorStore((s) => s.state);
  const price = useConfiguratorStore((s) => s.price);
  const isPricingLoading = useConfiguratorStore((s) => s.isPricingLoading);
  const isAddingToCart = useConfiguratorStore((s) => s.isAddingToCart);
  const lastCartResponse = useConfiguratorStore((s) => s.lastCartResponse);
  const setActiveSectionId = useConfiguratorStore((s) => s.setActiveSectionId);
  const setQuantity = useConfiguratorStore((s) => s.setQuantity);
  const addToCart = useConfiguratorStore((s) => s.addToCart);

  const handleAddToCart = async () => {
    const res = await addToCart(shopifyService);
    if (res && onAddedToCart) onAddedToCart(res);
  };

  return (
    <aside className="tw-summary-rail">
      <h3 className="tw-summary-title">Your Configuration</h3>

      <ul className="tw-summary-list">
        {product.sections.map((section) => {
          const valId =
            section.controlType === 'variant-select'
              ? state.variantId
              : state.selections[section.id];
          const choice = section.choices?.find((c) => c.id === valId);
          return (
            <li key={section.id} className="tw-summary-row">
              <div>
                <span className="tw-summary-label">{section.title}</span>
                <span className="tw-summary-value">{choice?.label ?? valId}</span>
              </div>
              <button
                type="button"
                className="tw-edit-btn"
                aria-label={`Edit ${section.title}`}
                onClick={() => setActiveSectionId(section.id)}
              >
                <Pencil size={13} />
              </button>
            </li>
          );
        })}
        <li className="tw-summary-row">
          <div>
            <span className="tw-summary-label">Custom Print</span>
            <span className="tw-summary-value">
              {state.decals.length > 0 ? `${state.decals.length} element(s)` : 'None'}
            </span>
          </div>
          <button
            type="button"
            className="tw-edit-btn"
            aria-label="Edit Custom Print"
            onClick={() => setActiveSectionId(product.sections[0]?.id ?? '')}
          >
            <Pencil size={13} />
          </button>
        </li>
      </ul>

      <div className="tw-divider" />

      <div className="tw-price-breakdown">
        <div className="tw-price-row">
          <span>Base Price</span>
          <span>{price ? formatINR(price.basePrice) : '—'}</span>
        </div>
        {price?.upgrades.map((u) => (
          <div key={u.code} className="tw-price-row">
            <span>{u.label}</span>
            <span>+{formatINR(u.amount)}</span>
          </div>
        ))}
        <div className="tw-price-total">
          <span>Total</span>
          <span>{isPricingLoading ? 'Calculating…' : price ? formatINR(price.grandTotal) : '—'}</span>
        </div>
      </div>

      <div className="tw-qty-row">
        <span>Quantity</span>
        <div className="tw-stepper">
          <button
            type="button"
            aria-label="Decrease quantity"
            onClick={() => setQuantity(state.quantity - 1, pricingService)}
            disabled={state.quantity <= 1}
          >
            <Minus size={14} />
          </button>
          <span>{state.quantity}</span>
          <button
            type="button"
            aria-label="Increase quantity"
            onClick={() => setQuantity(state.quantity + 1, pricingService)}
          >
            <Plus size={14} />
          </button>
        </div>
      </div>

      <div className="tw-cta-stack">
        <button
          type="button"
          className="tw-btn-primary"
          onClick={handleAddToCart}
          disabled={isAddingToCart || !price}
        >
          {isAddingToCart ? 'Adding…' : 'Add to Cart'}
        </button>
        <button
          type="button"
          className="tw-btn-secondary"
          onClick={() => downloadPdfSummary(product, state, price)}
        >
          <Download size={15} />
          <span>Download PDF Summary</span>
        </button>
      </div>

      {lastCartResponse && (
        <p className="tw-cart-confirm">
          Added to cart ({lastCartResponse.cartId.split('/').pop()})
        </p>
      )}
    </aside>
  );
}
