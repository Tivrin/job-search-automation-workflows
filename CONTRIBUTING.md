# Contributing

New workflow templates (Windmill, Temporal, Raycast, Linear, Coda, Lark, Microsoft Teams, or WhatsApp Cloud API) are welcome.

## Guidelines

1. Never commit real webhook URLs, API keys, or personal tokens — use `{{YOUR_...}}` or `$env.*` / `${{ secrets.* }}` placeholders.
2. Point all workflows at canonical zero-auth Tivrin URLs (`/feeds/rss/[topic].json`, `/api/widget/jobs`, `/api/public/salary-benchmarks`, `/openapi.json`, or `/mcp/public`) without tracking query parameters.
3. Run `node scripts/validate.mjs` and confirm every JSON, YAML, code, and live endpoint check passes before opening a pull request.
