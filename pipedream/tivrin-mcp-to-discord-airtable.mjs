export default defineComponent({
  name: "Tivrin Public MCP Search to Discord & Airtable",
  description: "Calls Tivrin zero-auth Streamable HTTP MCP (search_jobs) and routes matching roles to Discord and Airtable.",
  version: "1.0.0",
  props: {
    query: {
      type: "string",
      label: "Role or Skill Query",
      default: "Senior Software Engineer",
    },
    remoteOnly: {
      type: "boolean",
      label: "Remote Roles Only",
      default: true,
    },
    discordWebhookUrl: {
      type: "string",
      label: "Discord Webhook URL",
      secret: true,
    },
    airtablePat: {
      type: "string",
      label: "Airtable Personal Access Token (optional)",
      secret: true,
      optional: true,
    },
    airtableBaseId: {
      type: "string",
      label: "Airtable Base ID (optional)",
      optional: true,
    },
    airtableTableName: {
      type: "string",
      label: "Airtable Table Name",
      default: "Jobs",
      optional: true,
    },
  },
  async run({ $ }) {
    const mcpRes = await fetch("https://tivrin.com/mcp/public", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json, text/event-stream",
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "tools/call",
        params: {
          name: "search_jobs",
          arguments: { query: this.query, remote: this.remoteOnly, limit: 6 },
        },
      }),
    });
    if (!mcpRes.ok) throw new Error(`Tivrin MCP returned HTTP ${mcpRes.status}`);
    const payload = await mcpRes.json();
    const summaryText =
      payload?.result?.content?.find((c) => c.type === "text")?.text ||
      "Browse live verified roles at https://tivrin.com/jobs";

    const discordRes = await fetch(this.discordWebhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: "Tivrin Job Alerts",
        embeds: [
          {
            title: `Tivrin Live Verified Roles: ${this.query}`,
            url: "https://tivrin.com/jobs",
            description: summaryText.slice(0, 3800),
            color: 16238080,
          },
        ],
      }),
    });
    if (!discordRes.ok) throw new Error(`Discord webhook returned HTTP ${discordRes.status}`);

    let airtableLogged = false;
    if (this.airtablePat && this.airtableBaseId) {
      const atRes = await fetch(
        `https://api.airtable.com/v0/${this.airtableBaseId}/${encodeURIComponent(this.airtableTableName || "Jobs")}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${this.airtablePat}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            records: [
              {
                fields: {
                  Query: this.query,
                  Digest: summaryText.slice(0, 2000),
                  Source: "https://tivrin.com/mcp/public",
                },
              },
            ],
          }),
        }
      );
      airtableLogged = atRes.ok;
    }

    $.export("$summary", `Posted Tivrin MCP digest for "${this.query}" to Discord`);
    return { ok: true, query: this.query, airtableLogged };
  },
});
