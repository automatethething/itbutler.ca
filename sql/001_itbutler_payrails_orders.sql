create table if not exists public.itbutler_payrails_orders (
  id uuid primary key default gen_random_uuid(),
  vendor_tx_id text unique not null,
  amount_cents integer not null,
  currency text not null default 'cad',
  billing_interval text not null default 'month',
  status text not null default 'pending' check (status in ('pending', 'paid', 'refunded', 'disputed', 'canceled', 'lost')),
  source text,
  payrails_session_id text,
  checkout_url text,
  entitlement_token text,
  last_event_id text,
  last_event_type text,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.itbutler_payrails_orders enable row level security;

-- Server-side service-role access only. No browser policies needed for launch.
