import React from 'react';
import { product } from '../config/product';
import { formatINR } from '../utils/pricing';

interface OrderSummaryProps {
  quantity: number;
  unitPrice: number;
  subtotal: number;
  total: number;
  actionSlot?: React.ReactNode;
}

export const OrderSummary: React.FC<OrderSummaryProps> = ({
  quantity,
  unitPrice,
  subtotal,
  total,
  actionSlot,
}) => {
  return (
    <aside
      aria-label="Order summary"
      className="rounded-xl bg-[#EFECE4] border border-[#DDD6C8] p-6 space-y-5"
    >
      <h2 className="font-serif text-2xl font-semibold text-[#1A1D1A]">
        Order Summary
      </h2>

      <dl className="space-y-3 text-sm">
        <div className="flex items-center justify-between gap-4">
          <dt className="text-[#5C615A]">Product</dt>
          <dd className="font-medium text-[#1A1D1A] text-right">{product.name}</dd>
        </div>

        <div className="flex items-center justify-between gap-4">
          <dt className="text-[#5C615A]">Size</dt>
          <dd className="font-medium text-[#1A1D1A]">{product.size}</dd>
        </div>

        <div className="flex items-center justify-between gap-4">
          <dt className="text-[#5C615A]">Quantity</dt>
          <dd className="font-mono tabular-nums font-medium text-[#1A1D1A]">{quantity}</dd>
        </div>

        <div className="flex items-center justify-between gap-4">
          <dt className="text-[#5C615A]">Price per Unit</dt>
          <dd className="font-mono tabular-nums font-medium text-[#1A1D1A]">
            {formatINR(unitPrice)}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-4 pt-3 border-t border-[#DDD6C8]">
          <dt className="text-[#5C615A]">Subtotal</dt>
          <dd
            data-testid="summary-subtotal"
            className="font-mono tabular-nums font-medium text-[#1A1D1A]"
          >
            {formatINR(subtotal)}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-4 pt-3 border-t border-[#DDD6C8]">
          <dt className="text-base font-semibold text-[#1A1D1A]">Total Amount</dt>
          <dd
            data-testid="summary-total"
            className="font-mono tabular-nums text-xl font-semibold text-[#1D3B2A]"
          >
            {formatINR(total)}
          </dd>
        </div>
      </dl>

      {unitPrice === 0 && (
        <p className="text-xs text-[#6B6559] leading-relaxed">
          Price per unit is currently a ₹0 placeholder. Final order pricing and delivery details are confirmed on WhatsApp.
        </p>
      )}

      {actionSlot && <div className="pt-1">{actionSlot}</div>}
    </aside>
  );
};
