# IT Butler

Static landing page for `itbutler.ca`.

## Local preview

```bash
python3 -m http.server 8080
```

Open <http://localhost:8080>.

## Analytics

PostHog events use `https://logs.petrichorlabs.ca`:

- `itbutler_landing_viewed`
- `itbutler_offer_viewed`
- `itbutler_workflow_triage_click`
- `itbutler_offer_click`

## Deploy

GitHub Pages from `main` with custom domain `itbutler.ca`.
