import { useEffect, useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import type { DecorationLayer, ProductDefinition } from '../../domain';
import { useConfiguratorStore } from '../../store/configuratorStore';

interface TentModelProps {
  product: ProductDefinition;
}

function useCompositeTexture(outerColor: string, decorations: DecorationLayer[]) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.flipY = false;
    return tex;
  }, []);

  useEffect(() => {
    const canvas = texture.image as HTMLCanvasElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = canvas.width;
    ctx.fillStyle = outerColor;
    ctx.fillRect(0, 0, size, size);

    const drawLayer = (layer: DecorationLayer) => {
      const cx = layer.transform.x * size;
      const cy = layer.transform.y * size;
      const w = layer.transform.scaleX * size;
      const h = layer.transform.scaleY * size;
      const rad = (layer.transform.rotationDeg * Math.PI) / 180;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rad);

      if (layer.kind === 'text' && layer.text) {
        ctx.fillStyle = layer.color ?? '#FFFFFF';
        const px = Math.round((layer.fontSizePx ?? 28) * 2.2);
        ctx.font = `700 ${px}px ${layer.fontFamily ?? 'Inter'}, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(layer.text, 0, 0);
      } else if (layer.kind === 'logo' && layer.imageUrl) {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(rad);
          ctx.drawImage(img, -w / 2, -h / 2, w, h);
          ctx.restore();
          texture.needsUpdate = true;
        };
        img.src = layer.imageUrl;
      }

      ctx.restore();
    };

    const timer = setTimeout(() => {
      const sorted = [...decorations].sort((a, b) => a.zIndex - b.zIndex);
      for (const layer of sorted) {
        drawLayer(layer);
      }
      texture.needsUpdate = true;
    }, 50);

    return () => clearTimeout(timer);
  }, [texture, outerColor, decorations]);

  useEffect(() => {
    return () => texture.dispose();
  }, [texture]);

  return texture;
}

export function TentModel({ product }: TentModelProps) {
  const state = useConfiguratorStore((s) => s.state);
  const variant =
    product.sizeVariants.find((v) => v.id === state.sizeId) ?? product.sizeVariants[0];

  const { scene } = useGLTF(variant.modelUrl);

  const outerColor =
    product.colorPalette.find((c) => c.id === state.selections['canopy-outer'])?.value ??
    '#1B4332';
  const innerColor =
    product.colorPalette.find((c) => c.id === state.selections['canopy-inner'])?.value ??
    '#FFFFFF';
  const frameColor =
    product.materialOptions.frameFinishes?.find((c) => c.id === state.selections['frame'])?.value ??
    '#36393D';

  const compositeTexture = useCompositeTexture(outerColor, state.decorations);

  // Clone scene and materials per instance so cached useGLTF materials are never mutated
  const clonedScene = useMemo(() => {
    const clone = scene.clone(true);
    clone.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        if (Array.isArray(mesh.material)) {
          mesh.material = mesh.material.map((m) => m.clone());
        } else if (mesh.material) {
          mesh.material = mesh.material.clone();
        }
      }
    });
    return clone;
  }, [scene]);

  // Dispose cloned GPU resources when sizeId changes or component unmounts
  useEffect(() => {
    return () => {
      clonedScene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry?.dispose();
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          mats.forEach((m) => m?.dispose());
        }
      });
    };
  }, [clonedScene]);

  // Apply live colors & composite decal texture by material name
  useEffect(() => {
    clonedScene.traverse((obj) => {
      if (!(obj as THREE.Mesh).isMesh) return;
      const mesh = obj as THREE.Mesh;
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];

      for (const mat of mats) {
        if (!(mat instanceof THREE.MeshStandardMaterial)) continue;
        if (mat.name === 'fabric_Mat') {
          mat.map = compositeTexture;
          mat.color.set('#FFFFFF');
          mat.needsUpdate = true;
        } else if (mat.name === 'Inner_fabric') {
          mat.color.set(innerColor);
        } else if (mat.name === 'Metal_mat') {
          mat.color.set(frameColor);
        }
      }
    });
  }, [clonedScene, compositeTexture, innerColor, frameColor]);

  return <primitive object={clonedScene} />;
}
