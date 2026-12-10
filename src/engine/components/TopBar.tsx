import { ShoppingBag } from 'lucide-react';
import { useConfiguratorStore } from '../store/useConfiguratorStore';

interface TopBarProps {
  brandName: string;
  productName: string;
}

export function TopBar({ brandName, productName }: TopBarProps) {
  const cartCount = useConfiguratorStore((s) => s.cartCount);

  return (
    <header className="tw-topbar">
      <div className="tw-brand">
        <span className="tw-brand-mark" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M12 3L2 19H22L12 3Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
            <path d="M12 3V19" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </span>
        <span className="tw-brand-name">{brandName}</span>
      </div>

      <h1 className="tw-product-title">{productName}</h1>

      <div className="tw-cart-pill" aria-label={`Cart items: ${cartCount}`}>
        <ShoppingBag size={16} />
        <span>Cart</span>
        <span className="tw-cart-badge">{cartCount}</span>
      </div>
    </header>
  );
}
