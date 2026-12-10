import { ChevronDown, ChevronUp, Download } from 'lucide-react';
import type { ConfigurableSection, OptionChoice, PriceBreakdown } from '../../domain';
import { formatINR } from '../../services/pdf/generateConfigPdf';

interface MobileAccordionProps {
  sections: ConfigurableSection[];
  activeSectionId: string;
  onSelectSection: (id: string) => void;
  options: OptionChoice[];
  selectedOptionId: string;
  onSelectOption: (id: string) => void;
  price: PriceBreakdown | null;
  isPricingLoading: boolean;
  isAddingToCart: boolean;
  onAddToCart: () => void;
  onDownloadPdf: () => void;
}

export function MobileAccordion({
  sections,
  activeSectionId,
  onSelectSection,
  options,
  selectedOptionId,
  onSelectOption,
  price,
  isPricingLoading,
  isAddingToCart,
  onAddToCart,
  onDownloadPdf,
}: MobileAccordionProps) {
  return (
    <>
      <div className="tw-mobile-accordion">
        {sections.map((section) => {
          const isOpen = section.id === activeSectionId;
          return (
            <div key={section.id} className="tw-accordion-item">
              <button
                type="button"
                className="tw-accordion-trigger"
                onClick={() => onSelectSection(isOpen ? '' : section.id)}
                aria-expanded={isOpen}
              >
                <span>{section.label}</span>
                {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>

              {isOpen && (
                <div className="tw-accordion-body">
                  {section.kind === 'color' ? (
                    <div className="tw-swatch-grid">
                      {options.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          className={`tw-swatch-btn ${opt.id === selectedOptionId ? 'is-selected' : ''}`}
                          onClick={() => onSelectOption(opt.id)}
                        >
                          <span className="tw-swatch-circle" style={{ backgroundColor: opt.value }} />
                          <span>{opt.label}</span>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="tw-variant-list">
                      {options.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          className={`tw-variant-btn ${opt.id === selectedOptionId ? 'is-selected' : ''}`}
                          onClick={() => onSelectOption(opt.id)}
                        >
                          {opt.label}
                          {opt.priceDelta ? ` (+${formatINR(opt.priceDelta)})` : ''}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="tw-mobile-sticky-bar">
        <div>
          <span className="tw-summary-label">Total</span>
          <strong style={{ color: 'var(--tw-accent)', fontSize: 16 }}>
            {isPricingLoading ? '…' : price ? formatINR(price.total) : '—'}
          </strong>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            className="tw-btn-secondary"
            onClick={onDownloadPdf}
            aria-label="Download PDF Summary"
          >
            <Download size={15} />
          </button>
          <button
            type="button"
            className="tw-btn-primary"
            onClick={onAddToCart}
            disabled={isAddingToCart || isPricingLoading || !price}
            style={{ padding: '10px 16px' }}
          >
            {isAddingToCart ? 'Adding…' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </>
  );
}
