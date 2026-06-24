const {
  createCheckout,
  createPendingOrder,
  getOrigin,
  json,
  makeVendorTxId,
  updateOrder,
} = require('./_payrails');

module.exports = async function checkout(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'method_not_allowed' });

  try {
    const origin = getOrigin(req);
    const vendorTxId = makeVendorTxId();
    const source = req.headers.referer || 'landing';

    await createPendingOrder({ vendorTxId, source });
    const checkout = await createCheckout({
      vendorTxId,
      successUrl: `${origin}/paid.html?tx=${encodeURIComponent(vendorTxId)}`,
      cancelUrl: `${origin}/#offer`,
    });

    await updateOrder(vendorTxId, {
      payrails_session_id: checkout.session_id || checkout.checkout_id || null,
      checkout_url: checkout.checkout_url || null,
    });

    if (!checkout.checkout_url) return json(res, 502, { error: 'missing_checkout_url' });
    res.statusCode = 303;
    res.setHeader('location', checkout.checkout_url);
    res.end();
  } catch (error) {
    console.error('[itbutler-checkout]', error);
    res.statusCode = 303;
    res.setHeader('location', '/payment-unavailable.html');
    res.end();
  }
};
