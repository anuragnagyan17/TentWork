import { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, useGLTF } from '@react-three/drei';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import type { ProductDefinition } from '../../types';
import { useConfiguratorStore } from '../store/useConfiguratorStore';

interface Preview3DProps {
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

function useConfiguredColors(product: ProductDefinition) {
  const selections = useConfiguratorStore((s) => s.state.selections);
  const variantId = useConfiguratorStore((s) => s.state.variantId);

  const getColor = (slot: string, fallback: string) => {
    const section = product.sections.find((s) => s.materialSlot === slot);
    if (!section) return fallback;
    const choice = section.choices?.find((c) => c.id === selections[section.id]);
    return choice?.value ?? fallback;
  };

  return {
    variantId,
    outerColor: getColor('outer', '#1B4332'),
    innerColor: getColor('inner', '#FFFFFF'),
    frameColor: getColor('frame', '#C8CCD0'),
  };
}

function GLBTentModel({ product }: { product: ProductDefinition }) {
  const { variantId, outerColor, innerColor, frameColor } = useConfiguredColors(product);
  const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0];
  const { scene } = useGLTF(variant.glbUrl);

  const cloned = useMemo(() => scene.clone(true), [scene]);

  useEffect(() => {
    cloned.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        const mat = mesh.material as THREE.MeshStandardMaterial;
        if (!mat || !mat.name) return;
        if (mat.name === variant.materialMap.outer) mat.color.set(outerColor);
        if (mat.name === variant.materialMap.inner) mat.color.set(innerColor);
        if (mat.name === variant.materialMap.frame) mat.color.set(frameColor);
      }
    });
  }, [cloned, variant, outerColor, innerColor, frameColor]);

  return <primitive object={cloned} />;
}

function ProceduralTentFallback({ product }: { product: ProductDefinition }) {
  const { variantId, outerColor, innerColor, frameColor } = useConfiguredColors(product);
  const scale = variantId === 'tent-5x5' ? 0.82 : variantId === 'tent-8x8' ? 1.18 : 1;

  return (
    <group scale={[scale, scale, scale]} position={[0, -0.9, 0]}>
      {/* Outer Canopy */}
      <mesh position={[0, 2.25, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[2.1, 0.9, 4]} />
        <meshStandardMaterial color={outerColor} roughness={0.7} />
      </mesh>
      {/* Inner Canopy */}
      <mesh position={[0, 2.21, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[2.02, 0.85, 4]} />
        <meshStandardMaterial color={innerColor} roughness={0.8} side={THREE.BackSide} />
      </mesh>
      {/* 4 Frame Legs */}
      {[
        [-1.35, 1.0, -1.35],
        [1.35, 1.0, -1.35],
        [-1.35, 1.0, 1.35],
        [1.35, 1.0, 1.35],
      ].map(([x, y, z], idx) => (
        <mesh key={idx} position={[x, y, z]} castShadow>
          <cylinderGeometry args={[0.04, 0.04, 2.0, 12]} />
          <meshStandardMaterial color={frameColor} metalness={0.65} roughness={0.35} />
        </mesh>
      ))}
    </group>
  );
}

export function Preview3D({ product }: Preview3DProps) {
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
        camera={{ position: [4.2, 2.8, 4.2], fov: 42 }}
        style={{ background: '#EAEAE6', borderRadius: '10px' }}
      >
        <ambientLight intensity={0.75} />
        <directionalLight position={[5, 8, 5]} intensity={1.1} castShadow />
        <directionalLight position={[-4, 4, -4]} intensity={0.4} />

        <ModelErrorBoundary fallback={<ProceduralTentFallback product={product} />}>
          <Suspense fallback={<ProceduralTentFallback product={product} />}>
            <GLBTentModel product={product} />
          </Suspense>
        </ModelErrorBoundary>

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
