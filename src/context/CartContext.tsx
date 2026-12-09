import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { product } from '../config/product';
import {
  MIN_QUANTITY,
  calculateSubtotal,
  calculateTotal,
  clampQuantity,
} from '../utils/pricing';

const CART_STORAGE_KEY = 'gokul_dairy_cart_v1';

interface PersistedCart {
  productId: string;
  quantity: number;
}

export interface CartContextValue {
  /** 0 when cart is empty, >= 1 when Pure Desi Ghee (1 Litre) is in cart */
  quantity: number;
  isEmpty: boolean;
  itemCount: number;
  unitPrice: number;
  subtotal: number;
  total: number;
  addToCart: (amount?: number) => void;
  increaseQuantity: () => void;
  decreaseQuantity: () => void;
  setQuantity: (nextQty: number) => void;
  removeFromCart: () => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function readPersistedQuantity(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return 0;
    const parsed = JSON.parse(raw) as Partial<PersistedCart>;
    if (
      parsed &&
      parsed.productId === product.id &&
      typeof parsed.quantity === 'number' &&
      parsed.quantity >= MIN_QUANTITY
    ) {
      return clampQuantity(parsed.quantity);
    }
    return 0;
  } catch {
    return 0;
  }
}

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [quantity, setQuantityState] = useState<number>(() => readPersistedQuantity());

  useEffect(() => {
    try {
      if (quantity >= MIN_QUANTITY) {
        const payload: PersistedCart = {
          productId: product.id,
          quantity: clampQuantity(quantity),
        };
        window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(payload));
      } else {
        window.localStorage.removeItem(CART_STORAGE_KEY);
      }
    } catch {
      // Ignore storage quota or private-mode errors gracefully
    }
  }, [quantity]);

  const addToCart = useCallback((amount = 1) => {
    const safeAdd = clampQuantity(amount);
    setQuantityState((prev) => clampQuantity((prev > 0 ? prev : 0) + safeAdd));
  }, []);

  const increaseQuantity = useCallback(() => {
    setQuantityState((prev) => clampQuantity((prev > 0 ? prev : 0) + 1));
  }, []);

  const decreaseQuantity = useCallback(() => {
    // Strictly prevent quantity from becoming 0 or negative
    setQuantityState((prev) => (prev <= MIN_QUANTITY ? MIN_QUANTITY : clampQuantity(prev - 1)));
  }, []);

  const setQuantity = useCallback((nextQty: number) => {
    setQuantityState(clampQuantity(nextQty));
  }, []);

  const removeFromCart = useCallback(() => {
    setQuantityState(0);
  }, []);

  const clearCart = useCallback(() => {
    setQuantityState(0);
  }, []);

  const value = useMemo<CartContextValue>(() => {
    const isEmpty = quantity < MIN_QUANTITY;
    const subtotal = isEmpty ? 0 : calculateSubtotal(product.price, quantity);
    const total = isEmpty ? 0 : calculateTotal(product.price, quantity);
    return {
      quantity,
      isEmpty,
      itemCount: isEmpty ? 0 : quantity,
      unitPrice: product.price,
      subtotal,
      total,
      addToCart,
      increaseQuantity,
      decreaseQuantity,
      setQuantity,
      removeFromCart,
      clearCart,
    };
  }, [
    quantity,
    addToCart,
    increaseQuantity,
    decreaseQuantity,
    setQuantity,
    removeFromCart,
    clearCart,
  ]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within CartProvider');
  }
  return ctx;
}
