export const MIN_QUANTITY = 1;
export const MAX_QUANTITY = 99;

export function clampQuantity(quantity: number): number {
  if (!Number.isFinite(quantity)) return MIN_QUANTITY;
  return Math.min(MAX_QUANTITY, Math.max(MIN_QUANTITY, Math.floor(quantity)));
}

export function calculateSubtotal(unitPrice: number, quantity: number): number {
  const safePrice = Number.isFinite(unitPrice) && unitPrice >= 0 ? unitPrice : 0;
  const safeQty = clampQuantity(quantity);
  return Math.round(safePrice * safeQty * 100) / 100;
}

export function calculateTotal(unitPrice: number, quantity: number): number {
  return calculateSubtotal(unitPrice, quantity);
}

/**
 * Formats an amount in INR using Indian numbering conventions (e.g. ₹1,250).
 * Keeps integer display clean without unnecessary trailing decimals.
 */
export function formatINR(amount: number, symbol = '₹'): string {
  const safeAmount = Number.isFinite(amount) && amount >= 0 ? amount : 0;
  const hasDecimals = Math.abs(safeAmount % 1) > 0.001;
  const formatted = new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: hasDecimals ? 2 : 0,
  }).format(safeAmount);
  return `${symbol}${formatted}`;
}
