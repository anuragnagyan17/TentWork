import { useRef, useState } from 'react';
import { RotateCw } from 'lucide-react';
import type { DecorationLayer, Transform2D } from '../../domain';

interface Editor2DCanvasProps {
  decorations: DecorationLayer[];
  surfaceColor: string;
  onUpdateTransform: (id: string, partial: Partial<Transform2D>) => void;
}

/**
 * Top-down 2D canopy editor using an HTML container + SVG guide lines +
 * absolutely-positioned layer divs.
 *
 * Trade-off vs pure <svg>: DOM divs give native <img> rendering and crisp CSS
 * font rendering for text layers without SVG <foreignObject> quirks, while
 * normalized (0..1) coordinates keep it 1:1 with the 3D decal projection.
 */
export function Editor2DCanvas({
  decorations,
  surfaceColor,
  onUpdateTransform,
}: Editor2DCanvasProps) {
  const canvasRef = useRef<HTMLDivElement>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const startDrag = (e: React.PointerEvent, layer: DecorationLayer) => {
    e.stopPropagation();
    setSelectedId(layer.id);
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    const startX = e.clientX;
    const startY = e.clientY;
    const origX = layer.transform.x;
    const origY = layer.transform.y;

    const onMove = (ev: PointerEvent) => {
      const dx = (ev.clientX - startX) / rect.width;
      const dy = (ev.clientY - startY) / rect.height;
      onUpdateTransform(layer.id, {
        x: Math.min(0.95, Math.max(0.05, origX + dx)),
        y: Math.min(0.95, Math.max(0.05, origY + dy)),
      });
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  // TODO(v2): support independent per-axis / anchor-opposite corner resizing
  const startResize = (e: React.PointerEvent, layer: DecorationLayer) => {
    e.stopPropagation();
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    const startX = e.clientX;
    const origScaleX = layer.transform.scaleX;
    const origScaleY = layer.transform.scaleY;

    const onMove = (ev: PointerEvent) => {
      const dx = (ev.clientX - startX) / rect.width;
      const factor = Math.max(0.25, 1 + dx * 2);
      onUpdateTransform(layer.id, {
        scaleX: Math.min(0.9, Math.max(0.08, origScaleX * factor)),
        scaleY: Math.min(0.9, Math.max(0.06, origScaleY * factor)),
      });
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const startRotate = (e: React.PointerEvent, layer: DecorationLayer) => {
    e.stopPropagation();
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    const cx = rect.left + layer.transform.x * rect.width;
    const cy = rect.top + layer.transform.y * rect.height;

    const onMove = (ev: PointerEvent) => {
      const angle = (Math.atan2(ev.clientY - cy, ev.clientX - cx) * 180) / Math.PI + 90;
      onUpdateTransform(layer.id, { rotationDeg: Math.round(angle) });
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  return (
    <div className="tw-editor2d-wrap">
      <div
        ref={canvasRef}
        className="tw-editor2d-canvas"
        style={{ backgroundColor: surfaceColor }}
        onClick={() => setSelectedId(null)}
      >
        <svg className="tw-editor2d-guides" viewBox="0 0 100 100" preserveAspectRatio="none">
          <line x1="0" y1="0" x2="100" y2="100" stroke="rgba(255,255,255,0.28)" strokeWidth="0.4" />
          <line x1="100" y1="0" x2="0" y2="100" stroke="rgba(255,255,255,0.28)" strokeWidth="0.4" />
          <line x1="50" y1="0" x2="50" y2="100" stroke="rgba(255,255,255,0.35)" strokeWidth="0.4" strokeDasharray="2 2" />
          <line x1="0" y1="50" x2="100" y2="50" stroke="rgba(255,255,255,0.35)" strokeWidth="0.4" strokeDasharray="2 2" />
        </svg>

        {decorations.map((layer) => {
          const isSelected = layer.id === selectedId;
          const { x, y, scaleX, scaleY, rotationDeg } = layer.transform;
          return (
            <div
              key={layer.id}
              className={`tw-decal-box ${isSelected ? 'is-selected' : ''}`}
              style={{
                left: `${x * 100}%`,
                top: `${y * 100}%`,
                width: `${scaleX * 100}%`,
                height: `${scaleY * 100}%`,
                zIndex: layer.zIndex,
                transform: `translate(-50%, -50%) rotate(${rotationDeg}deg)`,
              }}
              onPointerDown={(e) => startDrag(e, layer)}
              onClick={(e) => e.stopPropagation()}
            >
              {layer.kind === 'logo' && layer.imageUrl && (
                <img
                  src={layer.imageUrl}
                  alt={layer.fileName ?? 'Uploaded logo'}
                  className="tw-decal-img"
                  draggable={false}
                />
              )}
              {layer.kind === 'logo' && !layer.imageUrl && (
                <span className="tw-decal-text" style={{ fontSize: 12, color: '#fff', opacity: 0.75 }}>
                  [{layer.fileName ?? 'Logo'}]
                </span>
              )}
              {layer.kind === 'text' && (
                <span
                  className="tw-decal-text"
                  style={{
                    fontFamily: layer.fontFamily ?? 'Inter',
                    fontSize: `${layer.fontSizePx ?? 24}px`,
                    color: layer.color ?? '#FFFFFF',
                  }}
                >
                  {layer.text}
                </span>
              )}

              {isSelected && (
                <>
                  <button
                    type="button"
                    className="tw-handle-rotate"
                    title="Rotate"
                    onPointerDown={(e) => startRotate(e, layer)}
                  >
                    <RotateCw size={12} />
                  </button>
                  <span className="tw-handle-corner tl" onPointerDown={(e) => startResize(e, layer)} />
                  <span className="tw-handle-corner tr" onPointerDown={(e) => startResize(e, layer)} />
                  <span className="tw-handle-corner bl" onPointerDown={(e) => startResize(e, layer)} />
                  <span className="tw-handle-corner br" onPointerDown={(e) => startResize(e, layer)} />
                </>
              )}
            </div>
          );
        })}
      </div>
      <p className="tw-editor2d-hint">
        Top-down canopy view — drag to position, corner handles to resize, top handle to rotate.
      </p>
    </div>
  );
}
