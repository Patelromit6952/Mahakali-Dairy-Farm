import React, { useState } from 'react';
import { Check, Minus, Plus, ShoppingBag } from 'lucide-react';
import { product } from '../config/product';
import { MIN_QUANTITY, formatINR } from '../utils/pricing';

interface ProductCardProps {
  onAddToCart: (quantity: number) => void;
  onBuyNow: (quantity: number) => void;
  onOpenCart: () => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  onAddToCart,
  onBuyNow,
  onOpenCart,
}) => {
  const [selectedQty, setSelectedQty] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  const handleDecrement = () => {
    setSelectedQty((q) => Math.max(MIN_QUANTITY, q - 1));
  };

  const handleIncrement = () => {
    setSelectedQty((q) => Math.min(99, q + 1));
  };

  const handleAdd = () => {
    onAddToCart(selectedQty);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 3200);
  };

  const handleBuyNow = () => {
    onBuyNow(selectedQty);
  };

  return (
    <section
      aria-label="Pure Desi Ghee 1 Litre product showcase"
      className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch"
    >
      {/* Left Column: High-Fidelity Studio Product Photography */}
      <div className="lg:col-span-6 flex">
        <div className="w-full rounded-xl overflow-hidden bg-[#EFECE4] border border-[#DDD6C8] flex items-center justify-center min-h-[340px] lg:min-h-[500px]">
          {!imageFailed ? (
            <img
              src={product.image}
              alt={`${product.name} — ${product.size} glass jar`}
              referrerPolicy="no-referrer"
              onError={() => setImageFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="p-10 text-center space-y-3">
              <p className="font-serif text-3xl text-[#1D3B2A]">{product.name}</p>
              <p className="text-sm text-[#5C615A]">{product.size} Glass Jar</p>
            </div>
          )}
        </div>
      </div>

      {/* Right Column: Contiguous Minimal Purchase Module */}
      <div className="lg:col-span-6 flex flex-col justify-center space-y-6 py-2">
        <div className="space-y-3">
          <p className="text-xs font-medium text-[#8C6621] tracking-wide">
            {product.originNote}
          </p>

          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#1A1D1A] leading-tight">
            {product.name}
          </h1>

          {/* Clean unboxed Size & Price metadata */}
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 pt-1">
            <span
              data-testid="product-unit-price"
              className="font-mono tabular-nums text-2xl sm:text-3xl font-medium text-[#1D3B2A]"
            >
              {formatINR(product.price)}
            </span>
            <span className="text-sm text-[#5C615A]" aria-hidden="true">
              ·
            </span>
            <span className="text-sm font-semibold text-[#1A1D1A]">
              Size: {product.size}
            </span>
          </div>

          {product.price === 0 && (
            <p className="text-xs text-[#6B6559]">
              Unit price is currently set to the ₹0 configuration placeholder and will be confirmed directly on WhatsApp.
            </p>
          )}
        </div>

        <p className="text-[15px] leading-relaxed text-[#3E433D]">
          {product.description}
        </p>

        {/* Single Available Size Note — strictly 1 Litre only */}
        <div className="pt-2 border-t border-[#DDD6C8]">
          <div className="flex items-center justify-between text-sm">
            <span className="text-[#5C615A]">Pack Size</span>
            <span className="font-semibold text-[#1A1D1A]">{product.size} (Single Standard Jar)</span>
          </div>
        </div>

        {/* Quantity Selector + Primary CTAs */}
        <div className="space-y-4 pt-2">
          <div className="flex items-center justify-between sm:justify-start gap-6">
            <label htmlFor="shop-quantity-value" className="text-sm font-medium text-[#1A1D1A]">
              Quantity
            </label>
            <div className="inline-flex items-center rounded-lg border border-[#CFC7B7] bg-[#FBF9F4]">
              <button
                type="button"
                onClick={handleDecrement}
                disabled={selectedQty <= MIN_QUANTITY}
                aria-label="Decrease product quantity"
                className="w-11 h-11 inline-flex items-center justify-center text-[#1A1D1A] hover:bg-[#EFECE4] disabled:opacity-35 disabled:cursor-not-allowed rounded-l-lg transition-colors cursor-pointer"
              >
                <Minus className="w-4 h-4" aria-hidden="true" />
              </button>
              <output
                id="shop-quantity-value"
                data-testid="shop-quantity-output"
                className="w-12 text-center font-mono tabular-nums text-sm font-semibold text-[#1A1D1A]"
              >
                {selectedQty}
              </output>
              <button
                type="button"
                onClick={handleIncrement}
                aria-label="Increase product quantity"
                className="w-11 h-11 inline-flex items-center justify-center text-[#1A1D1A] hover:bg-[#EFECE4] rounded-r-lg transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={handleAdd}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-[#1D3B2A] hover:bg-[#142A1E] text-[#FBF8F1] text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              {justAdded ? (
                <>
                  <Check className="w-4 h-4" aria-hidden="true" />
                  <span>Added to Cart</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                  <span>Add to Cart</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleBuyNow}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg border border-[#1D3B2A] text-[#1D3B2A] hover:bg-[#1D3B2A]/8 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Buy Now</span>
            </button>
          </div>

          {justAdded && (
            <div
              role="status"
              className="flex items-center justify-between gap-4 px-4 py-3 rounded-lg bg-[#EFECE4] border border-[#DDD6C8] text-sm text-[#1D3B2A]"
            >
              <span>
                Added {selectedQty} × {product.name} ({product.size}) to your cart.
              </span>
              <button
                type="button"
                onClick={onOpenCart}
                className="font-semibold underline underline-offset-4 hover:text-[#B6822A] cursor-pointer whitespace-nowrap shrink-0"
              >
                View Cart
              </button>
            </div>
          )}
        </div>

        {/* Concise Heritage Craft Details */}
        <div className="pt-4 border-t border-[#DDD6C8] space-y-2.5">
          <h2 className="text-xs font-semibold tracking-wider text-[#5C615A]">
            Craft & Purity Notes
          </h2>
          <ul className="space-y-1.5 text-sm text-[#3E433D]">
            {product.craftPoints.map((point) => (
              <li key={point} className="flex items-start gap-2.5">
                <span className="text-[#B6822A] select-none" aria-hidden="true">
                  —
                </span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};
