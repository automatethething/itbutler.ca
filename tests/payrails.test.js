const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const test = require('node:test');
const { AMOUNT_CENTS, verifyPayRailsSignature } = require('../api/_payrails');

test('charges the $500 monthly founding client amount', () => {
  assert.equal(AMOUNT_CENTS, 50000);
});

test('verifies PayRails webhook signature', () => {
  const raw = JSON.stringify({ event: 'payment.completed', vendor_tx_id: 'itbutler-sub-test' });
  const secret = 'whsec_test';
  const timestamp = 1_800_000_000;
  const digest = crypto.createHmac('sha256', secret).update(`${timestamp}.${raw}`).digest('hex');
  assert.doesNotThrow(() => verifyPayRailsSignature(raw, `t=${timestamp},v1=${digest}`, secret, timestamp * 1000));
  assert.throws(() => verifyPayRailsSignature(raw, `t=${timestamp},v1=bad`, secret, timestamp * 1000), /Invalid|Malformed/);
});
