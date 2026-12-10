import { useRef } from 'react';
import { RotateCw } from 'lucide-react';
import type { DecalElement, ProductDefinition } from '../../types';
import { useConfiguratorStore } from '../store/useConfiguratorStore';

interface Editor2DProps {
  product: ProductDefinition;
}

export function Editor2D({ product }: Editor2DProps) {
  const state = useConfiguratorStore((s) => s.state);
  const selectedDecalId = useConfiguratorStore((s) => s.selectedDecalId);
  const setSelectedDecalId = useConfiguratorStore((s) => s.setSelectedDecalId);
  const updateDecalTransform = useConfiguratorStore((s) => s.updateDecalTransform);
  const canvasRef = useRef<HTMLDivElement>(null);

  const outerSection = product.sections.find((s) => s.materialSlot === 'outer');
  const outerChoice = outerSection?.choices?.find(
    (c) => c.id === state.selections[outerSection.id]
  );
  const canopyColor = outerChoice?.value ?? '#1B4332';

  const startDrag = (e: React.PointerEvent, decal: DecalElement) => {
    e.stopPropagation();
    setSelectedDecalId(decal.id);
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const startX = e.clientX;
    const startY = e.clientY;
    const origX = decal.transform.x;
    const origY = decal.transform.y;

    const onMove = (ev: PointerEvent) => {
      const dx = (ev.clientX - startX) / rect.width;
      const dy = (ev.clientY - startY) / rect.height;
      updateDecalTransform(decal.id, {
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

  const startResize = (e: React.PointerEvent, decal: DecalElement) => {
    e.stopPropagation();
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const startX = e.clientX;
    const startY = e.clientY;
    const origW = decal.transform.width;
    const origH = decal.transform.height;

    const onMove = (ev: PointerEvent) => {
      const dx = (ev.clientX - startX) / rect.width;
      const dy = (ev.clientY - startY) / rect.height;
      updateDecalTransform(decal.id, {
        width: Math.min(0.85, Math.max(0.08, origW + dx * 2)),
        height: Math.min(0.85, Math.max(0.06, origH + dy * 2)),
      });
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const startRotate = (e: React.PointerEvent, decal: DecalElement) => {
    e.stopPropagation();
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const cx = rect.left + decal.transform.x * rect.width;
    const cy = rect.top + decal.transform.y * rect.height;

    const onMove = (ev: PointerEvent) => {
      const angle = (Math.atan2(ev.clientY - cy, ev.clientX - cx) * 180) / Math.PI + 90;
      updateDecalTransform(decal.id, { rotation: Math.round(angle) });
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
        style={{ backgroundColor: canopyColor }}
        onClick={() => setSelectedDecalId(null)}
      >
        {/* Faint diagonal + center crosshair guides */}
        <svg className="tw-editor2d-guides" viewBox="0 0 100 100" preserveAspectRatio="none">
          <line x1="0" y1="0" x2="100" y2="100" stroke="rgba(255,255,255,0.28)" strokeWidth="0.4" />
          <line x1="100" y1="0" x2="0" y2="100" stroke="rgba(255,255,255,0.28)" strokeWidth="0.4" />
          <line x1="50" y1="0" x2="50" y2="100" stroke="rgba(255,255,255,0.35)" strokeWidth="0.4" strokeDasharray="2 2" />
          <line x1="0" y1="50" x2="100" y2="50" stroke="rgba(255,255,255,0.35)" strokeWidth="0.4" strokeDasharray="2 2" />
        </svg>

        {state.decals.map((decal) => {
          const isSelected = decal.id === selectedDecalId;
          const { x, y, width, height, rotation } = decal.transform;
          return (
            <div
              key={decal.id}
              className={`tw-decal-box ${isSelected ? 'is-selected' : ''}`}
              style={{
                left: `${x * 100}%`,
                top: `${y * 100}%`,
                width: `${width * 100}%`,
                height: `${height * 100}%`,
                transform: `translate(-50%, -50%) rotate(${rotation}deg)`,
              }}
              onPointerDown={(e) => startDrag(e, decal)}
            >
              {decal.kind === 'image' && decal.image && (
                <img
                  src={decal.image.previewUrl}
                  alt={decal.image.fileName}
                  className="tw-decal-img"
                  draggable={false}
                />
              )}
              {decal.kind === 'text' && decal.text && (
                <span
                  className="tw-decal-text"
                  style={{
                    fontFamily: decal.text.fontFamily,
                    fontSize: `${decal.text.fontSize}px`,
                    color: decal.text.color,
                  }}
                >
                  {decal.text.content}
                </span>
              )}

              {isSelected && (
                <>
                  <button
                    type="button"
                    className="tw-handle-rotate"
                    title="Rotate"
                    onPointerDown={(e) => startRotate(e, decal)}
                  >
                    <RotateCw size={12} />
                  </button>
                  <span className="tw-handle-corner tl" onPointerDown={(e) => startResize(e, decal)} />
                  <span className="tw-handle-corner tr" onPointerDown={(e) => startResize(e, decal)} />
                  <span className="tw-handle-corner bl" onPointerDown={(e) => startResize(e, decal)} />
                  <span className="tw-handle-corner br" onPointerDown={(e) => startResize(e, decal)} />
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
