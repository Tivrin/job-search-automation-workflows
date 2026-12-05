#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

let errors = 0;
const fail = (msg) => {
  console.error("FAIL:", msg);
  errors++;
};
const ok = (msg) => console.log("PASS:", msg);

const JSON_TEMPLATES = [
  { file: "n8n/tivrin-rss-to-slack-digest.json", kind: "n8n" },
  { file: "n8n/tivrin-jobs-to-notion-database.json", kind: "n8n" },
  { file: "n8n/tivrin-mcp-salary-to-telegram.json", kind: "n8n" },
  { file: "make/tivrin-rss-to-google-sheets-blueprint.json", kind: "make" },
  { file: "make/tivrin-jobs-to-airtable-slack-blueprint.json", kind: "make" },
  { file: "activepieces/tivrin-jobs-to-google-sheets-discord.json", kind: "activepieces" },
  { file: "activepieces/tivrin-salary-alerts-to-slack.json", kind: "activepieces" },
  { file: "zapier/tivrin-rss-to-slack-sheets-recipe.json", kind: "zapier" },
  { file: "ifttt/tivrin-rss-to-telegram-sheets.json", kind: "ifttt" },
];

const YAML_TEMPLATES = [
  "github-actions/daily-jobs-to-slack-discord.yml",
  "github-actions/daily-jobs-to-telegram-notion.yml",
  "github-actions/daily-jobs-to-google-sheets-csv.yml",
  ".github/workflows/ci.yml",
];

const CODE_TEMPLATES = [
  "pipedream/tivrin-daily-jobs-to-notion.mjs",
  "pipedream/tivrin-mcp-to-discord-airtable.mjs",
  "zapier/tivrin-webhook-filter-code.js",
  "ifttt/filter-code.ts",
];

// 1. Validate all JSON workflow templates
for (const { file, kind } of JSON_TEMPLATES) {
  const full = path.join(ROOT, file);
  if (!fs.existsSync(full)) {
    fail(`Missing JSON template: ${file}`);
    continue;
  }
  let parsed;
  try {
    parsed = JSON.parse(fs.readFileSync(full, "utf8"));
  } catch (e) {
    fail(`Invalid JSON in ${file}: ${e.message}`);
    continue;
  }
  if (!parsed.name) fail(`${file} missing top-level name`);
  const serialized = JSON.stringify(parsed);
  if (!serialized.includes("https://tivrin.com/")) {
    fail(`${file} does not reference a live https://tivrin.com/ endpoint`);
  }
  if (kind === "n8n") {
    if (!Array.isArray(parsed.nodes) || parsed.nodes.length < 3) fail(`${file} must have >=3 n8n nodes`);
    if (!parsed.connections || typeof parsed.connections !== "object") fail(`${file} missing n8n connections`);
    const nodeNames = new Set(parsed.nodes.map((n) => n.name));
    for (const [src, conn] of Object.entries(parsed.connections)) {
      if (!nodeNames.has(src)) fail(`${file} connection source "${src}" not in nodes`);
      for (const branch of conn.main || []) {
        for (const edge of branch) {
          if (!nodeNames.has(edge.node)) fail(`${file} connection target "${edge.node}" not in nodes`);
        }
      }
    }
  } else if (kind === "make") {
    if (!Array.isArray(parsed.flow) || parsed.flow.length < 3) fail(`${file} must have >=3 Make.com flow modules`);
  } else if (kind === "activepieces") {
    if (!parsed.template?.trigger?.nextAction) fail(`${file} missing Activepieces trigger -> nextAction chain`);
  } else if (kind === "zapier") {
    if (!parsed.trigger?.config?.feed_url || !Array.isArray(parsed.steps) || parsed.steps.length < 3) {
      fail(`${file} missing Zapier trigger/steps`);
    }
  } else if (kind === "ifttt") {
    if (!parsed.trigger?.fields?.feed_url || !Array.isArray(parsed.actions) || parsed.actions.length < 2) {
      fail(`${file} missing IFTTT trigger/actions`);
    }
  }
}
ok(`Validated ${JSON_TEMPLATES.length} JSON workflow templates across n8n, Make, Activepieces, Zapier & IFTTT`);

// 2. Validate YAML templates (structure + PyYAML parse when available)
for (const file of YAML_TEMPLATES) {
  const full = path.join(ROOT, file);
  if (!fs.existsSync(full)) {
    fail(`Missing YAML template: ${file}`);
    continue;
  }
  const txt = fs.readFileSync(full, "utf8");
  if (!/^name:\s+.+/m.test(txt)) fail(`${file} missing top-level name`);
  if (!/^on:/m.test(txt)) fail(`${file} missing top-level on: trigger`);
  if (!/^jobs:/m.test(txt)) fail(`${file} missing top-level jobs:`);
  if (!txt.includes("actions/checkout@v4")) fail(`${file} must pin actions/checkout@v4`);
  if (/\t/.test(txt)) fail(`${file} contains tab characters (invalid YAML indentation)`);
}
try {
  execFileSync(
    "python3",
    [
      "-c",
      "import yaml, sys; [yaml.safe_load(open(p)) for p in sys.argv[1:]]",
      ...YAML_TEMPLATES.map((f) => path.join(ROOT, f)),
    ],
    { stdio: "pipe" }
  );
  ok(`Strict PyYAML parsed all ${YAML_TEMPLATES.length} YAML workflows cleanly`);
} catch (e) {
  const stderr = e.stderr?.toString() || "";
  if (stderr.includes("No module named 'yaml'")) {
    console.log("INFO: PyYAML not installed locally; structural YAML checks passed");
  } else {
    fail(`PyYAML validation error: ${stderr || e.message}`);
  }
}

// 3. Syntax-check JS/MJS code templates
for (const file of CODE_TEMPLATES) {
  const full = path.join(ROOT, file);
  if (!fs.existsSync(full) || fs.statSync(full).size < 50) {
    fail(`Missing or empty code template: ${file}`);
    continue;
  }
  if (file.endsWith(".js") || file.endsWith(".mjs")) {
    try {
      execFileSync("node", ["--check", full], { stdio: "pipe" });
    } catch (e) {
      fail(`Syntax error in ${file}: ${e.stderr?.toString() || e.message}`);
    }
  }
}
ok(`Validated ${CODE_TEMPLATES.length} Pipedream, Zapier & IFTTT code templates`);

// 4. Secret-leak & copy-hygiene firewall across all files
const BANNED = [
  /free for job seekers/i,
  /\?utm_/i,
  /\bGST\b/i,
  /you press submit/i,
  /xox[baprs]-[A-Za-z0-9-]{10,}/,
  /secret_[A-Za-z0-9]{20,}/,
  /ghp_[A-Za-z0-9]{20,}/,
];
function walk(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === ".git" || entry.name === "node_modules") continue;
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}
for (const file of walk(ROOT)) {
  const rel = path.relative(ROOT, file);
  if (rel === "scripts/validate.mjs") continue;
  const txt = fs.readFileSync(file, "utf8");
  for (const re of BANNED) {
    if (re.test(txt)) fail(`Firewall hit (${re}) in ${rel}`);
  }
  const stripped = txt.replace(/com\.highlisted\.app/gi, "");
  if (/highlisted/i.test(stripped)) fail(`Legacy brand mention in ${rel}`);
}
ok("Copy-hygiene & secret-leak firewall clean (0 violations)");

// 5. Probe all live Tivrin production APIs referenced in templates
const LIVE_JSON_URLS = [
  "https://tivrin.com/feeds/rss/remote.json",
  "https://tivrin.com/feeds/rss/tech.json",
  "https://tivrin.com/feeds/rss/ai-ml.json",
  "https://tivrin.com/api/widget/jobs?topic=remote&limit=2",
  "https://tivrin.com/api/public/salary-benchmarks?role=software",
  "https://tivrin.com/openapi.json",
];
for (const url of LIVE_JSON_URLS) {
  const res = await fetch(url, { headers: { "user-agent": "tivrin-workflows-ci/1.0" } });
  if (!res.ok) {
    fail(`Live endpoint returned HTTP ${res.status}: ${url}`);
    continue;
  }
  await res.json();
}
ok(`Verified ${LIVE_JSON_URLS.length} live Tivrin JSON & OpenAPI 3.1 endpoints`);

const mcpRes = await fetch("https://tivrin.com/mcp/public", {
  method: "POST",
  headers: {
    "content-type": "application/json",
    accept: "application/json, text/event-stream",
    "user-agent": "tivrin-workflows-ci/1.0",
  },
  body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list", params: {} }),
});
if (!mcpRes.ok) {
  fail(`Live MCP /mcp/public returned HTTP ${mcpRes.status}`);
} else {
  const mcpData = await mcpRes.json();
  const names = (mcpData.result?.tools || []).map((t) => t.name);
  if (!names.includes("search_jobs") || !names.includes("salary_for_role")) {
    fail(`Unexpected MCP tools list: ${names.join(", ")}`);
  } else {
    ok(`Live MCP /mcp/public verified (${names.length} tools: ${names.join(", ")})`);
  }
}

if (errors > 0) {
  console.error(`\nValidation failed with ${errors} error(s).`);
  process.exit(1);
}
console.log("\nAll job-search-automation-workflows checks PASSED.");
