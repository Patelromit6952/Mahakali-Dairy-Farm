import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWhatsAppOrderUrl,
  generateWhatsAppMessage,
  isPlaceholderWhatsAppNumber,
} from './whatsappOrder';

test('generateWhatsAppMessage matches the exact required WhatsApp order template', () => {
  const msg = generateWhatsAppMessage({
    customerName: 'Meera Joshi',
    customerPhone: '+91 98765 43210',
    customerAddress: '22 Banyan Lane, Rajkot, Gujarat 360001',
    productName: 'Pure Desi Ghee',
    productSize: '1 Litre',
    quantity: 2,
    unitPrice: 1800,
  });

  const expected = `Hello! I would like to place an order.

CUSTOMER DETAILS

Name: Meera Joshi
Phone: +91 98765 43210
Delivery Address: 22 Banyan Lane, Rajkot, Gujarat 360001

ORDER DETAILS

Product: Pure Desi Ghee
Size: 1 Litre
Quantity: 2
Price per Unit: ₹1800
Total Amount: ₹3600

Please confirm my order.

Thank you!`;

  assert.equal(msg, expected);
});

test('buildWhatsAppOrderUrl encodes message and uses official wa.me format', () => {
  const { url, message } = buildWhatsAppOrderUrl({
    customerName: 'Aarav',
    customerPhone: '+91 98765 43210',
    customerAddress: 'Plot 7, Surat',
    productName: 'Pure Desi Ghee',
    productSize: '1 Litre',
    quantity: 1,
    unitPrice: 0,
    whatsappNumber: '+91 99999 88888',
  });

  assert.ok(url.startsWith('https://wa.me/919999988888?text='));
  assert.equal(decodeURIComponent(url.split('?text=')[1]), message);
});

test('isPlaceholderWhatsAppNumber identifies unconfigured placeholder', () => {
  assert.equal(isPlaceholderWhatsAppNumber('YOUR_WHATSAPP_NUMBER'), true);
  assert.equal(isPlaceholderWhatsAppNumber('919876543210'), false);
});
