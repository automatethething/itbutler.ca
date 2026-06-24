# PayRails Subscription Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a $500 CAD/month PayRails checkout path to IT Butler.

**Architecture:** Keep the static landing page. Add Vercel serverless functions for checkout and webhook handling. Persist orders through Supabase REST before calling PayRails; no client secrets.

**Tech Stack:** Static HTML, Vercel Node serverless functions, PayRails API, Supabase REST, Node built-in test runner.

---

### Task 1: Shared payment helpers
- [ ] Create `api/_payrails.js` with checkout, Supabase order persistence, and webhook signature helpers.
- [ ] Add small Node tests for signature verification and amount constants.

### Task 2: Checkout + webhook functions
- [ ] Create `api/checkout.js` to persist pending subscription orders and redirect to PayRails.
- [ ] Create `api/webhooks/payrails.js` to verify signatures and update order status idempotently.

### Task 3: Landing page wiring
- [ ] Add a $500/month payment form/button above the fold.
- [ ] Add `paid.html` success page.
- [ ] Document required Vercel env vars and SQL.

### Task 4: Verify + deploy
- [ ] Run Node tests.
- [ ] Deploy with Vercel after env vars and table exist.
