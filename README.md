# IT Butler

Static landing page + Vercel functions for `itbutler.ca`.

## Local preview

```bash
vercel dev
```

Open <http://localhost:3000>.

## Analytics

PostHog events use `https://logs.petrichorlabs.ca`:

- `itbutler_landing_viewed`
- `itbutler_offer_viewed`
- `itbutler_workflow_triage_click`
- `itbutler_offer_click`
- `itbutler_subscription_checkout_click`

## Payments

Live checkout currently uses the PayPal hosted subscription button in `index.html`:

- Plan: `P-3JV54620MB982790FNJF6YDY`
- Price: `$500 CAD/month`
- Approval redirects to `/paid.html?subscription=...`

PayRails checkout remains available as the server-side fallback:

- `POST /api/checkout` creates a $500 CAD/month checkout.
- `POST /api/webhooks/payrails` verifies PayRails signatures and updates orders.
- Orders persist in Supabase table `itbutler_payrails_orders`.

Required Vercel env vars for PayRails fallback:

- `APP_URL` — production URL
- `PAYRAILS_API_KEY` — server-side PayRails key
- `PAYRAILS_WEBHOOK_SECRET` — PayRails webhook signing secret
- `PAYRAILS_BASE_URL` — PayRails API base URL
- `PAYRAILS_CURRENCY` — `cad`
- `SUPABASE_URL` — Supabase project URL
- `SUPABASE_SERVICE_ROLE_KEY` — server-side Supabase key

Run SQL before enabling checkout:

```bash
psql "$DATABASE_URL" -f sql/001_itbutler_payrails_orders.sql
```

PayRails webhook URL:

```text
https://itbutler.ca/api/webhooks/payrails
```

## Tests

```bash
node --test tests/*.test.js
```

## Deploy

```bash
vercel --prod --yes
```
