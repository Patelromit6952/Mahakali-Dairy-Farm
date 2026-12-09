import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateSubtotal,
  calculateTotal,
  clampQuantity,
  formatINR,
} from './pricing';

test('clampQuantity prevents zero, negative, and non-integer values', () => {
  assert.equal(clampQuantity(0), 1);
  assert.equal(clampQuantity(-5), 1);
  assert.equal(clampQuantity(Number.NaN), 1);
  assert.equal(clampQuantity(2.9), 2);
  assert.equal(clampQuantity(150), 99);
});

test('calculateSubtotal and calculateTotal handle 0 placeholder and positive INR prices', () => {
  assert.equal(calculateSubtotal(0, 3), 0);
  assert.equal(calculateSubtotal(1850, 2), 3700);
  assert.equal(calculateTotal(1850, 4), 7400);
  assert.equal(calculateTotal(1200, 0), 1200);
});

test('formatINR formats Indian currency properly', () => {
  assert.equal(formatINR(0), '₹0');
  assert.equal(formatINR(1850), '₹1,850');
  assert.equal(formatINR(125000), '₹1,25,000');
});
