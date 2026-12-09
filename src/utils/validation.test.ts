import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeIndianMobile, validateCheckoutForm } from './validation';

test('normalizeIndianMobile accepts standard Indian mobile formats', () => {
  assert.equal(normalizeIndianMobile('9876543210'), '+91 98765 43210');
  assert.equal(normalizeIndianMobile('+91 98765 43210'), '+91 98765 43210');
  assert.equal(normalizeIndianMobile('919876543210'), '+91 98765 43210');
  assert.equal(normalizeIndianMobile('098765-43210'), '+91 98765 43210');
  assert.equal(normalizeIndianMobile('6123456789'), '+91 61234 56789');
});

test('normalizeIndianMobile rejects invalid numbers', () => {
  assert.equal(normalizeIndianMobile('1234567890'), null);
  assert.equal(normalizeIndianMobile('5876543210'), null);
  assert.equal(normalizeIndianMobile('98765'), null);
  assert.equal(normalizeIndianMobile('98765abcde'), null);
  assert.equal(normalizeIndianMobile(''), null);
});

test('validateCheckoutForm requires all three fields and validates cleanly', () => {
  const emptyResult = validateCheckoutForm({
    fullName: '',
    mobileNumber: '',
    deliveryAddress: '',
  });
  assert.equal(emptyResult.isValid, false);
  assert.ok(emptyResult.errors.fullName);
  assert.ok(emptyResult.errors.mobileNumber);
  assert.ok(emptyResult.errors.deliveryAddress);

  const validResult = validateCheckoutForm({
    fullName: 'Aarav Patel',
    mobileNumber: '+91 98765 43210',
    deliveryAddress: '14 Heritage Bunglows, Navrangpura, Ahmedabad, Gujarat 380009',
  });
  assert.equal(validResult.isValid, true);
  assert.deepEqual(validResult.errors, {});
  assert.equal(validResult.normalizedPhone, '+91 98765 43210');
});
