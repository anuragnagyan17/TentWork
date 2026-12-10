import { StrictMode, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { EmbedInboundMessage, EmbedOutboundMessage } from './domain/embedMessages';
import { Configurator } from './engine/Configurator';
import {
  TENT_PLACEHOLDER_DECORATIONS,
  tentProductDefinition,
} from './products/tent/tentDefinition';
import { pricingService } from './services/pricing/MockPricingService';
import { shopifyClient } from './services/shopify/MockShopifyClient';
import { useConfiguratorStore } from './store/configuratorStore';
import './styles.css';

const PRODUCTS = {
  tent: tentProductDefinition,
  'custom-popup-tent': tentProductDefinition,
} as const;

function EmbedApp() {
  const params = new URLSearchParams(window.location.search);
  const initialId = params.get('productId') ?? 'tent';
  const [productId, setProductId] = useState<string>(initialId);
  const parentOriginRef = useRef<string | null>(
    document.referrer ? new URL(document.referrer).origin : null
  );
  const state = useConfiguratorStore((s) => s.state);

  const postToParent = (msg: EmbedOutboundMessage) => {
    if (window.parent === window || !parentOriginRef.current) return;
    window.parent.postMessage(msg, parentOriginRef.current);
  };

  useEffect(() => {
    postToParent({ type: 'tentwork:ready' });

    const onMessage = (event: MessageEvent<EmbedInboundMessage>) => {
      if (parentOriginRef.current && event.origin !== parentOriginRef.current) return;
      if (!parentOriginRef.current && event.origin) {
        parentOriginRef.current = event.origin;
      }
      if (event.data?.type === 'tentwork:setProduct' && event.data.productId) {
        setProductId(event.data.productId);
      }
    };

    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  useEffect(() => {
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => {
      postToParent({
        type: 'tentwork:resize',
        height: document.documentElement.scrollHeight,
      });
    });
    observer.observe(document.body);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!state.productId) return;
    postToParent({ type: 'tentwork:configChanged', state });
  }, [state]);

  const product =
    PRODUCTS[productId as keyof typeof PRODUCTS] ?? tentProductDefinition;

  return (
    <Configurator
      product={product}
      initialDecorations={TENT_PLACEHOLDER_DECORATIONS}
      pricingService={pricingService}
      shopifyClient={shopifyClient}
      embedMode
    />
  );
}

const mountNode = document.getElementById('root');
if (mountNode) {
  createRoot(mountNode).render(
    <StrictMode>
      <EmbedApp />
    </StrictMode>
  );
}
