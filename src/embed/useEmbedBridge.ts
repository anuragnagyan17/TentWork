import { useCallback, useEffect } from 'react';
import { useConfiguratorStore } from '../engine/store/useConfiguratorStore';
import type { EmbedOutboundEvent, ShopifyCartResponse } from '../types';

function postToParent(event: EmbedOutboundEvent) {
  if (typeof window === 'undefined' || window.parent === window) return;
  window.parent.postMessage(event, '*');
}

export function useEmbedBridge(productId: string) {
  const state = useConfiguratorStore((s) => s.state);
  const price = useConfiguratorStore((s) => s.price);

  useEffect(() => {
    postToParent({ type: 'tentwork:ready', payload: { productId } });
  }, [productId]);

  useEffect(() => {
    if (!state.productId) return;
    postToParent({ type: 'tentwork:config_changed', payload: { state, price } });
  }, [state, price]);

  useEffect(() => {
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => {
      postToParent({
        type: 'tentwork:resize',
        payload: { height: document.documentElement.scrollHeight },
      });
    });
    observer.observe(document.body);
    return () => observer.disconnect();
  }, []);

  const notifyAddedToCart = useCallback(
    (cart: ShopifyCartResponse) => {
      if (!price) return;
      postToParent({
        type: 'tentwork:added_to_cart',
        payload: { state, price, cart },
      });
    },
    [state, price]
  );

  return { notifyAddedToCart };
}
