const { json, updateOrder, verifyPayRailsSignature } = require('../_payrails');

function readRawBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

module.exports = async function payrailsWebhook(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'method_not_allowed' });

  const rawBody = await readRawBody(req);
  try {
    verifyPayRailsSignature(
      rawBody,
      req.headers['x-payrails-signature'],
      process.env.PAYRAILS_WEBHOOK_SECRET || '',
    );
  } catch (error) {
    console.error('[itbutler-webhook] signature failed', error);
    return json(res, 401, { error: 'invalid_signature' });
  }

  try {
    const event = JSON.parse(rawBody);
    const type = event.event_type || event.event || '';
    const vendorTxId = event.vendor_tx_id;
    if (!vendorTxId) return json(res, 200, { received: true, ignored: 'missing_vendor_tx_id' });

    const patch = {
      last_event_id: event.event_id || event.id || null,
      last_event_type: type,
      payrails_session_id: event.session_id || event.checkout_id || null,
      updated_at: new Date().toISOString(),
    };

    if (type === 'payment.completed' || type === 'subscription.active' || type === 'subscription.created') {
      patch.status = 'paid';
      patch.paid_at = new Date().toISOString();
      patch.entitlement_token = event.entitlement_token || null;
    } else if (type === 'payment.refunded') {
      patch.status = 'refunded';
    } else if (type === 'payment.disputed') {
      patch.status = 'disputed';
    } else if (type === 'dispute.lost' || type === 'subscription.canceled') {
      patch.status = 'canceled';
    }

    await updateOrder(vendorTxId, patch);
    return json(res, 200, { received: true });
  } catch (error) {
    console.error('[itbutler-webhook]', error);
    return json(res, 500, { error: 'webhook_failed' });
  }
};
