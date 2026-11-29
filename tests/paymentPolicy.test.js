import test from 'node:test';
import assert from 'node:assert/strict';
import { isCashPaymentAllowed } from '../src/services/paymentPolicy.js';

test('cash is allowed for final totals from ₹1 through ₹1,000', () => {
  assert.equal(isCashPaymentAllowed(1), true);
  assert.equal(isCashPaymentAllowed(1000), true);
});

test('cash is unavailable above ₹1,000 and for invalid totals', () => {
  assert.equal(isCashPaymentAllowed(1001), false);
  assert.equal(isCashPaymentAllowed(0), false);
  assert.equal(isCashPaymentAllowed(1000.5), false);
  assert.equal(isCashPaymentAllowed(Number.NaN), false);
});
