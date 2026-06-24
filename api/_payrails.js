const crypto = require('node:crypto');

const AMOUNT_CENTS = 50000;
const CURRENCY = process.env.PAYRAILS_CURRENCY || 'cad';
const PAYRAILS_BASE_URL = process.env.PAYRAILS_BASE_URL || 'https://payments.petrichorlabs.ca';
const APP_URL = process.env.APP_URL || 'https://itbutler.ca';
const TABLE = 'itbutler_payrails_orders';

function json(res, status, body) {
  res.statusCode = status;
  res.setHeader('content-type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(body));
}

function getOrigin(req) {
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  const proto = req.headers['x-forwarded-proto'] || 'https';
  return host ? `${proto}://${host}` : APP_URL;
}

function makeVendorTxId() {
  return `itbutler-sub-${crypto.randomUUID()}`;
}

function requireEnv(name) {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not configured`);
  return value;
}

async function supabase(path, options = {}) {
  const url = requireEnv('SUPABASE_URL').replace(/\/$/, '');
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY;
  if (!key) throw new Error('SUPABASE_SERVICE_ROLE_KEY is not configured');

  const res = await fetch(`${url}/rest/v1/${path}`, {
    ...options,
    headers: {
      apikey: key,
      authorization: `Bearer ${key}`,
      'content-type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) throw new Error(data?.message || data?.error || `Supabase ${res.status}`);
  return data;
}

async function createPendingOrder({ vendorTxId, source }) {
  const row = {
    vendor_tx_id: vendorTxId,
    amount_cents: AMOUNT_CENTS,
    currency: CURRENCY,
    status: 'pending',
    billing_interval: 'month',
    source: source || 'landing',
  };
  const data = await supabase(TABLE, {
    method: 'POST',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify(row),
  });
  return data?.[0] || row;
}

async function updateOrder(vendorTxId, patch) {
  return supabase(`${TABLE}?vendor_tx_id=eq.${encodeURIComponent(vendorTxId)}`, {
    method: 'PATCH',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify(patch),
  });
}

async function createCheckout({ vendorTxId, successUrl, cancelUrl }) {
  const apiKey = requireEnv('PAYRAILS_API_KEY');
  const body = {
    amount_cents: AMOUNT_CENTS,
    currency: CURRENCY,
    vendor_tx_id: vendorTxId,
    success_url: successUrl,
    cancel_url: cancelUrl,
    // ponytail: PayRails docs here only expose checkout/init; include recurring intent and fail visibly if unsupported.
    mode: 'subscription',
    interval: 'month',
    billing_interval: 'month',
    description: 'IT Butler AI Operator Partner — monthly founding client plan',
  };

  const res = await fetch(`${PAYRAILS_BASE_URL}/api/checkout/init`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': apiKey },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  const data = text ? JSON.parse(text) : {};
  if (!res.ok) throw new Error(data.error || `PayRails checkout init failed with ${res.status}`);
  return data;
}

function verifyPayRailsSignature(rawBody, signatureHeader, secret, nowMs = Date.now()) {
  if (!signatureHeader) throw new Error('Missing signature');
  const parts = Object.fromEntries(signatureHeader.split(',').map((part) => {
    const [key, value] = part.split('=');
    return [key && key.trim(), value && value.trim()];
  }));
  const timestamp = Number(parts.t);
  const v1 = parts.v1;
  if (!timestamp || !v1) throw new Error('Malformed signature');
  if (Math.abs(nowMs / 1000 - timestamp) > 300) throw new Error('Stale signature');

  const expected = crypto
    .createHmac('sha256', secret)
    .update(`${timestamp}.${rawBody}`)
    .digest('hex');
  const a = Buffer.from(expected);
  const b = Buffer.from(v1);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) throw new Error('Invalid signature');
}

module.exports = {
  AMOUNT_CENTS,
  CURRENCY,
  PAYRAILS_BASE_URL,
  json,
  getOrigin,
  makeVendorTxId,
  createPendingOrder,
  updateOrder,
  createCheckout,
  verifyPayRailsSignature,
};
