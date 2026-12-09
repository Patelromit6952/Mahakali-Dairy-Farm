import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { business } from '../config/business';
import { useCart } from '../context/CartContext';
import { ProductCard } from './ProductCard';

interface ShopPageProps {
  onBackToFarm: () => void;
  onOpenCart: () => void;
}

export const ShopPage: React.FC<ShopPageProps> = ({ onBackToFarm, onOpenCart }) => {
  const { addToCart } = useCart();

  const handleBuyNow = (quantity: number) => {
    addToCart(quantity);
    onOpenCart();
  };

  return (
    <main className="min-h-screen bg-[#F7F4EE] text-[#1A1D1A] pt-24 pb-20 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto space-y-12">
        <div className="flex items-center justify-between gap-4 border-b border-[#DDD6C8] pb-5">
          <button
            type="button"
            onClick={onBackToFarm}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#5C615A] hover:text-[#1D3B2A] transition-colors cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to 3D Farm Tour</span>
          </button>
          <p className="text-xs text-[#5C615A] hidden sm:block">
            Direct Farm Ordering · Confirmed on WhatsApp
          </p>
        </div>

        <ProductCard
          onAddToCart={addToCart}
          onBuyNow={handleBuyNow}
          onOpenCart={onOpenCart}
        />

        {/* Quiet, honest ordering note */}
        <footer className="pt-8 border-t border-[#DDD6C8] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#5C615A]">
          <p>
            {business.brandName} · {business.location} · Direct WhatsApp Ordering (No account or online payment required)
          </p>
          <p>Payment & delivery schedule confirmed personally on WhatsApp.</p>
        </footer>
      </div>
    </main>
  );
};
