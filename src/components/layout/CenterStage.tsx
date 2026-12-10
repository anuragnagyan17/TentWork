import { lazy, Suspense } from 'react';
import { RotateCcw } from 'lucide-react';
import type { DecorationLayer, ProductDefinition, Transform2D } from '../../domain';
import { Editor2DCanvas } from '../editor2d/Editor2DCanvas';

const Preview3DCanvas = lazy(() =>
  import('../preview3d/Preview3DCanvas').then((m) => ({ default: m.Preview3DCanvas }))
);

export type StageViewMode = '2d' | '3d';

interface CenterStageProps {
  product: ProductDefinition;
  title: string;
  caption: string;
  viewMode: StageViewMode;
  onChangeViewMode: (mode: StageViewMode) => void;
  decorations: DecorationLayer[];
  surfaceColor: string;
  onUpdateTransform: (id: string, partial: Partial<Transform2D>) => void;
  onReset: () => void;
}

export function CenterStage({
  product,
  title,
  caption,
  viewMode,
  onChangeViewMode,
  decorations,
  surfaceColor,
  onUpdateTransform,
  onReset,
}: CenterStageProps) {
  return (
    <section className="tw-stage">
      <div className="tw-stage-header">
        <div>
          <h2 className="tw-stage-title">{title}</h2>
          {caption && <p className="tw-stage-helper">{caption}</p>}
        </div>

        <div className="tw-stage-actions">
          <div className="tw-segmented" role="tablist" aria-label="View mode">
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === '2d'}
              className={`tw-seg-btn ${viewMode === '2d' ? 'is-active' : ''}`}
              onClick={() => onChangeViewMode('2d')}
            >
              2D Editor
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === '3d'}
              className={`tw-seg-btn ${viewMode === '3d' ? 'is-active' : ''}`}
              onClick={() => onChangeViewMode('3d')}
            >
              3D Preview
            </button>
          </div>

          <button type="button" className="tw-reset-btn" onClick={onReset}>
            <RotateCcw size={14} />
            <span>Reset</span>
          </button>
        </div>
      </div>

      <div className="tw-stage-viewport">
        {viewMode === '2d' ? (
          <Editor2DCanvas
            decorations={decorations}
            surfaceColor={surfaceColor}
            onUpdateTransform={onUpdateTransform}
          />
        ) : (
          <Suspense
            fallback={
              <div style={{ margin: 'auto', color: '#6B6B66', fontSize: 13 }}>
                Loading 3D Preview…
              </div>
            }
          >
            <Preview3DCanvas product={product} />
          </Suspense>
        )}
      </div>
    </section>
  );
}
