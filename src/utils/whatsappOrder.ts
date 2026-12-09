import { calculateTotal } from './pricing';

export interface WhatsAppOrderInput {
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  productName: string;
  productSize: string;
  quantity: number;
  unitPrice: number;
  whatsappNumber: string;
}

export function sanitizeWhatsAppNumber(rawNumber: string): string {
  const trimmed = rawNumber.trim();
  if (trimmed === 'YOUR_WHATSAPP_NUMBER') return trimmed;
  return trimmed.replace(/[\s+\-()]/g, '');
}

export function isPlaceholderWhatsAppNumber(whatsappNumber: string): boolean {
  const cleaned = sanitizeWhatsAppNumber(whatsappNumber);
  return !cleaned || cleaned === 'YOUR_WHATSAPP_NUMBER' || !/^\d{8,15}$/.test(cleaned);
}

export function generateWhatsAppMessage(input: Omit<WhatsAppOrderInput, 'whatsappNumber'>): string {
  const totalAmount = calculateTotal(input.unitPrice, input.quantity);

  return [
    'Hello! I would like to place an order.',
    '',
    'CUSTOMER DETAILS',
    '',
    `Name: ${input.customerName.trim()}`,
    `Phone: ${input.customerPhone.trim()}`,
    `Delivery Address: ${input.customerAddress.trim()}`,
    '',
    'ORDER DETAILS',
    '',
    `Product: ${input.productName}`,
    `Size: ${input.productSize}`,
    `Quantity: ${input.quantity}`,
    `Price per Unit: ₹${input.unitPrice}`,
    `Total Amount: ₹${totalAmount}`,
    '',
    'Please confirm my order.',
    '',
    'Thank you!',
  ].join('\n');
}

export function buildWhatsAppOrderUrl(input: WhatsAppOrderInput): {
  url: string;
  message: string;
  sanitizedNumber: string;
} {
  const message = generateWhatsAppMessage(input);
  const sanitizedNumber = sanitizeWhatsAppNumber(input.whatsappNumber);
  const url = `https://wa.me/${sanitizedNumber}?text=${encodeURIComponent(message)}`;
  return { url, message, sanitizedNumber };
}
