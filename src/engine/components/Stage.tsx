import { RotateCcw } from 'lucide-react';
import type { ConfigurableSection, PricingService, ProductDefinition } from '../../types';
import { useConfiguratorStore } from '../store/useConfiguratorStore';
import { Editor2D } from './Editor2D';
import { Preview3D } from './Preview3D';

interface StageProps {
  product: ProductDefinition;
  activeSection: ConfigurableSection | undefined;
  pricingService: PricingService;
}

export function Stage({ product, activeSection, pricingService }: StageProps) {
  const viewMode = useConfiguratorStore((s) => s.viewMode);
  const setViewMode = useConfiguratorStore((s) => s.setViewMode);
  const reset = useConfiguratorStore((s) => s.reset);

  return (
    <section className="tw-stage">
      <div className="tw-stage-header">
        <div>
          <h2 className="tw-stage-title">{activeSection?.title ?? product.name}</h2>
          {activeSection?.helperText && (
            <p className="tw-stage-helper">{activeSection.helperText}</p>
          )}
        </div>

        <div className="tw-stage-actions">
          <div className="tw-segmented" role="tablist" aria-label="View mode">
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === '2d'}
              className={`tw-seg-btn ${viewMode === '2d' ? 'is-active' : ''}`}
              onClick={() => setViewMode('2d')}
            >
              2D Editor
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === '3d'}
              className={`tw-seg-btn ${viewMode === '3d' ? 'is-active' : ''}`}
              onClick={() => setViewMode('3d')}
            >
              3D Preview
            </button>
          </div>

          <button
            type="button"
            className="tw-reset-btn"
            onClick={() => reset(pricingService)}
            title="Reset configuration"
          >
            <RotateCcw size={14} />
            <span>Reset</span>
          </button>
        </div>
      </div>

      <div className="tw-stage-viewport">
        {viewMode === '2d' ? <Editor2D product={product} /> : <Preview3D product={product} />}
      </div>
    </section>
  );
}
