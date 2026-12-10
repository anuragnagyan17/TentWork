import { Component, Suspense, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, Environment, OrbitControls } from '@react-three/drei';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import type { ProductDefinition } from '../../domain';
import { TentModel } from './TentModel';

interface Preview3DCanvasProps {
  product: ProductDefinition;
}

class ModelErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

export function Preview3DCanvas({ product }: Preview3DCanvasProps) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const [zoomPct, setZoomPct] = useState(100);

  const nudge = (dAzimuth: number, dPolar: number) => {
    const ctrl = controlsRef.current;
    if (!ctrl) return;
    ctrl.setAzimuthalAngle(ctrl.getAzimuthalAngle() + dAzimuth);
    ctrl.setPolarAngle(Math.min(Math.PI / 2, Math.max(0.2, ctrl.getPolarAngle() + dPolar)));
    ctrl.update();
  };

  const handleZoomChange = (pct: number) => {
    setZoomPct(pct);
    const ctrl = controlsRef.current;
    if (!ctrl) return;
    const distance = 8 - (pct / 200) * 5;
    const dir = ctrl.object.position.clone().sub(ctrl.target).normalize();
    ctrl.object.position.copy(ctrl.target).add(dir.multiplyScalar(distance));
    ctrl.update();
  };

  return (
    <div className="tw-preview3d-wrap">
      <Canvas
        shadows
        gl={{ preserveDrawingBuffer: true }}
        camera={{ position: [4.2, 2.8, 4.2], fov: 42 }}
        style={{ background: '#EAEAE6', borderRadius: '10px' }}
      >
        {/* 3-point studio lighting */}
        <ambientLight intensity={0.45} />
        <directionalLight position={[5, 8, 5]} intensity={1.1} castShadow />
        <directionalLight position={[-5, 4, 2]} intensity={0.45} />
        <directionalLight position={[0, 5, -6]} intensity={0.55} />

        <Environment preset="studio" />

        <ModelErrorBoundary
          fallback={
            <mesh position={[0, 0.8, 0]}>
              <boxGeometry args={[1.6, 1.6, 1.6]} />
              <meshStandardMaterial color="#1B4332" wireframe />
            </mesh>
          }
        >
          <Suspense fallback={null}>
            <TentModel product={product} />
          </Suspense>
        </ModelErrorBoundary>

        <ContactShadows position={[0, -0.01, 0]} opacity={0.35} scale={10} blur={2} />
        <OrbitControls ref={controlsRef} enablePan={false} minDistance={2.5} maxDistance={9} />
      </Canvas>

      <div className="tw-preview3d-controls">
        <div className="tw-nudge-group" aria-label="Rotate model">
          <button type="button" onClick={() => nudge(-0.25, 0)} title="Rotate left">
            <ArrowLeft size={14} />
          </button>
          <button type="button" onClick={() => nudge(0, -0.15)} title="Tilt up">
            <ArrowUp size={14} />
          </button>
          <button type="button" onClick={() => nudge(0, 0.15)} title="Tilt down">
            <ArrowDown size={14} />
          </button>
          <button type="button" onClick={() => nudge(0.25, 0)} title="Rotate right">
            <ArrowRight size={14} />
          </button>
        </div>

        <div className="tw-zoom-group">
          <input
            type="range"
            min={50}
            max={180}
            value={zoomPct}
            onChange={(e) => handleZoomChange(Number(e.target.value))}
            aria-label="Zoom"
          />
          <span className="tw-zoom-readout">{zoomPct}%</span>
        </div>
      </div>
    </div>
  );
}
