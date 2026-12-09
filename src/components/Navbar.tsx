import React from 'react';
import { ShoppingBag } from 'lucide-react';
import { business } from '../config/business';
import { useCart } from '../context/CartContext';

export type AppView = 'farm' | 'shop' | 'cart';

interface NavbarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
}

/**
 * Minimal 3-zone top navigation bar:
 * [Brand wordmark] — [Our Farm, Shop] — [Cart action with count]
 * Uses solid/rgba surfaces (never backdrop-blur over WebGL).
 */
export const Navbar: React.FC<NavbarProps> = ({ activeView, onNavigate }) => {
  const { itemCount } = useCart();
  const isFarm = activeView === 'farm';

  return (
    <header
      className={`fixed top-0 inset-x-0 z-30 h-14 sm:h-16 transition-colors duration-200 ${
        isFarm
          ? 'bg-[#141812]/86 border-b border-white/10 text-[#FBF8F1]'
          : 'bg-[#F7F4EE]/96 border-b border-[#DDD6C8] text-[#1A1D1A]'
      }`}
    >
      <div className="max-w-6xl mx-auto h-full px-3 sm:px-6 flex items-center justify-between gap-3 sm:gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('farm')}
          className="font-serif text-lg sm:text-2xl font-semibold tracking-tight whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B6822A]"
        >
          {business.shortName}
        </button>

        {/* Zone 2: Minimal Text Nav Links */}
        <nav aria-label="Primary navigation" className="flex items-center gap-4 sm:gap-8">
          <button
            type="button"
            onClick={() => onNavigate('farm')}
            aria-current={activeView === 'farm' ? 'page' : undefined}
            className={`text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
              activeView === 'farm'
                ? 'border-[#D9A94E] text-[#FBF8F1]'
                : isFarm
                  ? 'border-transparent text-[#CFC8B8] hover:text-[#FBF8F1]'
                  : 'border-transparent text-[#5C615A] hover:text-[#1A1D1A]'
            }`}
          >
            Our Farm
          </button>

          <button
            type="button"
            onClick={() => onNavigate('shop')}
            aria-current={activeView === 'shop' ? 'page' : undefined}
            className={`text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
              activeView === 'shop'
                ? 'border-[#1D3B2A] text-[#1D3B2A]'
                : isFarm
                  ? 'border-transparent text-[#CFC8B8] hover:text-[#FBF8F1]'
                  : 'border-transparent text-[#5C615A] hover:text-[#1A1D1A]'
            }`}
          >
            Shop
          </button>
        </nav>

        {/* Zone 3: Single Primary Cart Action */}
        <button
          type="button"
          onClick={() => onNavigate('cart')}
          aria-label={`Shopping cart with ${itemCount} ${itemCount === 1 ? 'item' : 'items'}`}
          className={`inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B6822A] ${
            isFarm
              ? 'bg-[#C99438] text-[#141812] hover:bg-[#DAA649]'
              : activeView === 'cart'
                ? 'bg-[#1D3B2A] text-[#FBF8F1]'
                : 'bg-[#1D3B2A] text-[#FBF8F1] hover:bg-[#142A1E]'
          }`}
        >
          <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" aria-hidden="true" />
          <span>Cart</span>
          <span
            data-testid="navbar-cart-count"
            className="font-mono tabular-nums text-[11px] sm:text-xs opacity-90"
          >
            ({itemCount})
          </span>
        </button>
      </div>
    </header>
  );
};
