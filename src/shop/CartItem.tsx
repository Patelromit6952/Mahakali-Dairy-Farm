import React, { useState } from 'react';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { product } from '../config/product';
import { MIN_QUANTITY, formatINR } from '../utils/pricing';

interface CartItemProps {
  quantity: number;
  unitPrice: number;
  subtotal: number;
  onIncrease: () => void;
  onDecrease: () => void;
  onRemove: () => void;
}

export const CartItem: React.FC<CartItemProps> = ({
  quantity,
  unitPrice,
  subtotal,
  onIncrease,
  onDecrease,
  onRemove,
}) => {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="flex flex-col sm:flex-row gap-5 p-5 sm:p-6 rounded-xl bg-[#FBF9F4] border border-[#DDD6C8]">
      <div className="w-full sm:w-32 h-36 sm:h-32 rounded-lg overflow-hidden bg-[#EFECE4] border border-[#DDD6C8] shrink-0 flex items-center justify-center">
        {!imgError ? (
          <img
            src={product.image}
            alt={`${product.name} (${product.size})`}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <span className="font-serif text-lg text-[#1D3B2A] px-2 text-center">
            {product.name}
          </span>
        )}
      </div>

      <div className="flex-1 flex flex-col justify-between gap-4">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-serif text-2xl font-semibold text-[#1A1D1A]">
              {product.name}
            </h2>
            <p className="text-sm text-[#5C615A]">
              Size: <span className="font-medium text-[#1A1D1A]">{product.size}</span>
              <span className="mx-2" aria-hidden="true">
                ·
              </span>
              <span className="font-mono tabular-nums">
                {formatINR(unitPrice)} / jar
              </span>
            </p>
          </div>

          <button
            type="button"
            onClick={onRemove}
            aria-label={`Remove ${product.name} from cart`}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#7A342B] hover:text-[#5C231C] px-2.5 py-1.5 rounded-md hover:bg-[#7A342B]/8 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Remove</span>
          </button>
        </div>

        <div className="flex items-center justify-between gap-4 pt-3 border-t border-[#E8E2D6]">
          <div className="inline-flex items-center rounded-lg border border-[#CFC7B7] bg-[#F7F4EE]">
            <button
              type="button"
              onClick={onDecrease}
              disabled={quantity <= MIN_QUANTITY}
              aria-label="Decrease cart quantity"
              className="w-10 h-10 inline-flex items-center justify-center text-[#1A1D1A] hover:bg-[#EFECE4] disabled:opacity-35 disabled:cursor-not-allowed rounded-l-lg transition-colors cursor-pointer"
            >
              <Minus className="w-4 h-4" aria-hidden="true" />
            </button>
            <span
              data-testid="cart-item-quantity"
              className="w-11 text-center font-mono tabular-nums text-sm font-semibold text-[#1A1D1A]"
            >
              {quantity}
            </span>
            <button
              type="button"
              onClick={onIncrease}
              aria-label="Increase cart quantity"
              className="w-10 h-10 inline-flex items-center justify-center text-[#1A1D1A] hover:bg-[#EFECE4] rounded-r-lg transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="text-right">
            <p className="text-xs text-[#5C615A]">Subtotal</p>
            <p
              data-testid="cart-item-subtotal"
              className="font-mono tabular-nums text-lg font-semibold text-[#1D3B2A]"
            >
              {formatINR(subtotal)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
