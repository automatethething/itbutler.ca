const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

test('renders PayPal subscription checkout for the $500 monthly plan', () => {
  assert.match(html, /paypal-button-container-P-3JV54620MB982790FNJF6YDY/);
  assert.match(html, /client-id=ATEH-Lyl3UPSlaq7uktB0tvzqDo9LYrblX1gh9IkWTRt8E322LmhwdLC0-o__Z_B_tZeUM0hNodjdTUM/);
  assert.match(html, /plan_id:\s*'P-3JV54620MB982790FNJF6YDY'/);
});

test('tracks approved PayPal subscriptions without blocking checkout', () => {
  assert.match(html, /itbutler_paypal_subscription_approved/);
  assert.doesNotMatch(html, /alert\(data\.subscriptionID\)/);
});
