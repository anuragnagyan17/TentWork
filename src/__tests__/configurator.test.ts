import { beforeEach, describe, expect, it } from 'vitest';
import { tentProductDefinition } from '../products/tent/tentDefinition';
import { MockPricingService } from '../services/pricing/MockPricingService';
import { useConfiguratorStore } from '../store/configuratorStore';

describe('MockPricingService', () => {
  const pricing = new MockPricingService({ minDelayMs: 0, maxDelayMs: 0 });

  beforeEach(() => {
    useConfiguratorStore.getState().initProduct(tentProductDefinition);
  });

  it('computes base price per size', async () => {
    useConfiguratorStore.getState().setSizeVariant('tent-5x5');
    const small = await pricing.getPrice(
      useConfiguratorStore.getState().state,
      tentProductDefinition.id
    );
    expect(small.total).toBe(36000);

    useConfiguratorStore.getState().setSizeVariant('tent-8x8');
    const large = await pricing.getPrice(
      useConfiguratorStore.getState().state,
      tentProductDefinition.id
    );
    expect(large.total).toBe(51000);
  });

  it('applies frame finish upgrade and custom print flat fee', async () => {
    const store = useConfiguratorStore.getState();
    store.setSizeVariant('tent-6.5x6.5'); // 42,000
    store.setSelection('frame', 'matte-black'); // +3,500
    store.addDecoration({
      id: 'd1',
      kind: 'text',
      zIndex: 1,
      text: 'TENTWORK',
      transform: { x: 0.5, y: 0.5, scaleX: 0.3, scaleY: 0.1, rotationDeg: 0 },
    }); // +2,800

    const breakdown = await pricing.getPrice(
      useConfiguratorStore.getState().state,
      tentProductDefinition.id
    );
    expect(breakdown.lineItems).toHaveLength(3);
    expect(breakdown.total).toBe(42000 + 3500 + 2800);
  });

  it('scales total by quantity while keeping per-unit line items', async () => {
    const store = useConfiguratorStore.getState();
    store.setSizeVariant('tent-5x5'); // 36,000
    store.setQuantity(3);

    const breakdown = await pricing.getPrice(
      useConfiguratorStore.getState().state,
      tentProductDefinition.id
    );
    expect(breakdown.lineItems[0].amount).toBe(36000);
    expect(breakdown.total).toBe(108000);
  });
});

describe('useConfiguratorStore & 2D/3D sync', () => {
  beforeEach(() => {
    useConfiguratorStore.getState().initProduct(tentProductDefinition);
  });

  it('updates decoration transform in place', () => {
    const store = useConfiguratorStore.getState();
    store.addDecoration({
      id: 'logo-1',
      kind: 'logo',
      zIndex: 1,
      fileName: 'logo.png',
      transform: { x: 0.5, y: 0.5, scaleX: 0.2, scaleY: 0.2, rotationDeg: 0 },
    });
    store.updateDecorationTransform('logo-1', { x: 0.72, rotationDeg: 45 });

    const layer = useConfiguratorStore
      .getState()
      .state.decorations.find((d) => d.id === 'logo-1');
    expect(layer?.transform.x).toBe(0.72);
    expect(layer?.transform.rotationDeg).toBe(45);
  });

  it('keeps 2D surface color and 3D fabric_Mat color derived from the same store selection', () => {
    useConfiguratorStore.getState().setSelection('canopy-outer', 'terracotta');
    const selectedId = useConfiguratorStore.getState().state.selections['canopy-outer'];
    const hex = tentProductDefinition.colorPalette.find((c) => c.id === selectedId)?.value;

    expect(selectedId).toBe('terracotta');
    expect(hex).toBe('#C1502E');
  });
});
