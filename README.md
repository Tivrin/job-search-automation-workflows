<div align="center">

<a href="https://tivrin.com/connector">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/tivrin/.github/main/profile/assets/tivrin-logo-white-2400.png" />
    <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/tivrin/.github/main/profile/assets/tivrin-logo-2400.png" />
    <img alt="Tivrin Job Search Automation Workflows" src="https://raw.githubusercontent.com/tivrin/.github/main/profile/assets/tivrin-logo-on-ink-2400.png" width="220" />
  </picture>
</a>

# Job Search Automation Workflows (n8n, Make, Pipedream, Activepieces, Zapier, IFTTT & GitHub Actions)

**Ready-to-import automation blueprints streaming daily verified direct-employer job alerts and stated-salary benchmarks from Tivrin's live zero-auth feeds (`/feeds/rss/[topic].json`), OpenAPI 3.1 API (`/openapi.json`), and public MCP server (`/mcp/public`) directly into Notion, Airtable, Google Sheets, Slack, Discord, and Telegram.**

Built by [**Tivrin**](https://tivrin.com) (**500,000+ verified direct-employer roles across 34,000+ employers in 28 global markets**). Zero Tivrin API keys required for read-only public workflows.

<p>
  <a href="https://github.com/Tivrin/job-search-automation-workflows/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/Tivrin/job-search-automation-workflows/ci.yml?label=Template%20CI&style=for-the-badge" alt="CI Status" /></a>
  <a href="https://tivrin.com/openapi.json"><img src="https://img.shields.io/badge/OpenAPI-3.1_Zero--Auth-111111?style=for-the-badge&logo=openapiinitiative&logoColor=FACC15" alt="OpenAPI 3.1" /></a>
  <a href="https://tivrin.com/connector"><img src="https://img.shields.io/badge/MCP_Server-tivrin.com%2Fmcp%2Fpublic-111111?style=for-the-badge&logo=anthropic&logoColor=FACC15" alt="Public MCP" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-16a34a?style=for-the-badge" alt="MIT License" /></a>
</p>

</div>

---

## Workflow Template Catalog (7 Automation Platforms × 6 Destinations)

| Platform | Template File | Data Source (Zero Auth) | Destination(s) |
| :--- | :--- | :--- | :--- |
| **n8n** | [`n8n/tivrin-rss-to-slack-digest.json`](n8n/tivrin-rss-to-slack-digest.json) | `/feeds/rss/remote.json` | **Slack** (Block Kit Digest) |
| **n8n** | [`n8n/tivrin-jobs-to-notion-database.json`](n8n/tivrin-jobs-to-notion-database.json) | `/api/widget/jobs?topic=ai-ml` | **Notion** (Job Pipeline DB) |
| **n8n** | [`n8n/tivrin-mcp-salary-to-telegram.json`](n8n/tivrin-mcp-salary-to-telegram.json) | `/mcp/public` (`search_jobs`) | **Telegram** (HTML Alerts) |
| **Make.com** | [`make/tivrin-rss-to-google-sheets-blueprint.json`](make/tivrin-rss-to-google-sheets-blueprint.json) | `/feeds/rss/tech.json` | **Google Sheets** |
| **Make.com** | [`make/tivrin-jobs-to-airtable-slack-blueprint.json`](make/tivrin-jobs-to-airtable-slack-blueprint.json) | `/api/widget/jobs?topic=remote` | **Airtable + Slack** |
| **Pipedream** | [`pipedream/tivrin-daily-jobs-to-notion.mjs`](pipedream/tivrin-daily-jobs-to-notion.mjs) | `/feeds/rss/[topic].json` | **Notion** |
| **Pipedream** | [`pipedream/tivrin-mcp-to-discord-airtable.mjs`](pipedream/tivrin-mcp-to-discord-airtable.mjs) | `/mcp/public` (`search_jobs`) | **Discord + Airtable** |
| **Activepieces** | [`activepieces/tivrin-jobs-to-google-sheets-discord.json`](activepieces/tivrin-jobs-to-google-sheets-discord.json) | `/feeds/rss/remote.json` | **Google Sheets + Discord** |
| **Activepieces** | [`activepieces/tivrin-salary-alerts-to-slack.json`](activepieces/tivrin-salary-alerts-to-slack.json) | `/api/public/salary-benchmarks` | **Slack** |
| **Zapier** | [`zapier/tivrin-rss-to-slack-sheets-recipe.json`](zapier/tivrin-rss-to-slack-sheets-recipe.json) + [`tivrin-webhook-filter-code.js`](zapier/tivrin-webhook-filter-code.js) | `/feeds/rss/[topic]` + `/openapi.json` | **Google Sheets + Slack + Airtable** |
| **IFTTT** | [`ifttt/tivrin-rss-to-telegram-sheets.json`](ifttt/tivrin-rss-to-telegram-sheets.json) + [`filter-code.ts`](ifttt/filter-code.ts) | `/feeds/rss/[topic]` | **Telegram + Google Sheets + Discord** |
| **GitHub Actions** | [`github-actions/daily-jobs-to-slack-discord.yml`](github-actions/daily-jobs-to-slack-discord.yml) | `/feeds/rss/[topic].json` | **Slack + Discord** |
| **GitHub Actions** | [`github-actions/daily-jobs-to-telegram-notion.yml`](github-actions/daily-jobs-to-telegram-notion.yml) | `/api/widget/jobs` | **Telegram + Notion** |
| **GitHub Actions** | [`github-actions/daily-jobs-to-google-sheets-csv.yml`](github-actions/daily-jobs-to-google-sheets-csv.yml) | `/feeds/rss/[topic].json` | **CSV Archive + Google Sheets Webhook** |

---

## Live Zero-Auth Endpoints Powered by Tivrin

Swap any topic slug across every template (`remote`, `tech`, `ai-ml`, `finance`, `freshers`, `internships`, `gulf`, `global`):

| Endpoint | Format | Use Case |
| :--- | :---: | :--- |
| `https://tivrin.com/feeds/rss/{topic}.json` | JSON Feed 1.1 | Structured job title, employer, location, stated pay & canonical apply URL |
| `https://tivrin.com/feeds/rss/{topic}` | RSS 2.0 XML | Native RSS triggers in Zapier, IFTTT, Feedly, Slack `/feed`, and Make |
| `https://tivrin.com/api/widget/jobs?topic=remote&limit=15` | REST JSON | Filter by `topic`, `role`, `company`, `city`, `remote`, and `limit` |
| `https://tivrin.com/api/public/salary-benchmarks?role=software` | REST JSON | Live median, P25, and P75 employer-stated pay by role, city & experience |
| `https://tivrin.com/openapi.json` | OpenAPI 3.1 | 1-click import into ChatGPT Custom Actions, Zapier AI Actions, Postman & SDKs |
| [`https://tivrin.com/mcp/public`](https://tivrin.com/mcp/public) | Streamable HTTP MCP | Native JSON-RPC 2.0 `search_jobs`, `get_job`, `salary_for_role` for AI agents |

---

## 30-Second Setup Per Platform

- **n8n:** Open n8n -> **Workflows** -> **Import from File** -> upload any JSON in `n8n/` -> set your destination env vars (`SLACK_WEBHOOK_URL`, `NOTION_API_KEY` + `NOTION_DATABASE_ID`, or `TELEGRAM_BOT_TOKEN` + `TELEGRAM_CHAT_ID`) -> toggle **Active**.
- **Make.com:** Create a new Scenario -> click **More (...)** -> **Import Blueprint** -> upload either file in `make/` -> connect Google Sheets, Airtable, or Slack -> schedule daily.
- **Pipedream:** Create a scheduled Workflow -> add a **Node.js** step -> paste either component in `pipedream/` -> configure props & deploy.
- **Activepieces:** Open Activepieces -> **Import Flow** -> select any JSON in `activepieces/` -> connect Google Sheets, Discord, or Slack -> publish.
- **Zapier:** Create a Zap using **RSS by Zapier** (`https://tivrin.com/feeds/rss/remote`) -> add **Code by Zapier** with `zapier/tivrin-webhook-filter-code.js` -> route matches to Google Sheets, Slack, or Airtable (or import `https://tivrin.com/openapi.json` directly into Zapier AI Actions).
- **IFTTT:** Create an Applet with **RSS Feed** trigger (`https://tivrin.com/feeds/rss/remote`) -> paste `ifttt/filter-code.ts` into Filter Code -> connect Telegram, Google Sheets, or Discord Webhooks.
- **GitHub Actions:** Copy any YAML in `github-actions/` into `.github/workflows/` of your own repo -> add destination secrets under **Settings -> Secrets and variables -> Actions** -> runs automatically on schedule with zero servers.

---

## Pair With Tivrin's Open-Source Ecosystem

- **1-Click Apply on Any Career Portal:** [AI Job Copilot Extension (Chrome, Edge, Firefox & Opera)](https://tivrin.com/extension) · [Download Desktop & Mobile Apps](https://tivrin.com/download)
- **Live Labor Market Research:** [2026 Hiring Pulse Report](https://tivrin.com/reports/hiring-pulse-2026) · [500,000+ Verified Roles](https://tivrin.com)
- **Standalone Multi-Channel Bot (Docker + Deduplication):** [`Tivrin/tivrin-job-alerts-bot`](https://github.com/Tivrin/tivrin-job-alerts-bot)
- **AI IDE Skills & OpenAPI Actions:** [`Tivrin/tivrin-claude-cursor-skills`](https://github.com/Tivrin/tivrin-claude-cursor-skills)
- **Official MCP Server:** [`Tivrin/tivrin-mcp-server`](https://github.com/Tivrin/tivrin-mcp-server) · **Developer Portal:** [tivrin.github.io](https://tivrin.github.io/)


## Tivrin Live Tools & Feeds (`500,000+` Verified Roles · `28` Markets)

- **100%-Remote Global Jobs XML Feed (`10,700+` roles):** [`https://tivrin.com/feeds/generic-remote.xml`](https://tivrin.com/feeds/generic-remote.xml)
- **Global Visa Sponsor & Eligibility Checker:** [tivrin.com/tools/visa-checker](https://tivrin.com/tools/visa-checker)
- **ATS Resume vs JD Match:** [tivrin.com/tools/jd-match](https://tivrin.com/tools/jd-match)
- **Global Offer Compare:** [tivrin.com/tools/offer-compare](https://tivrin.com/tools/offer-compare)
- **ATS Resume Score:** [tivrin.com/tools/resume-score](https://tivrin.com/tools/resume-score)
- **MCP Server (`tivrin-mcp-server 1.3.1`, 9 Tools):** `npx -y github:Tivrin/tivrin-mcp-server` · [`https://tivrin.com/mcp/public`](https://tivrin.com/mcp/public)

MIT License © 2026 [Tivrin](https://tivrin.com)
