export default defineComponent({
  name: "Tivrin Verified Jobs Feed to Notion",
  description: "Streams fresh verified jobs from Tivrin JSON Feed (zero API key) into a Notion database.",
  version: "1.0.0",
  props: {
    topic: {
      type: "string",
      label: "Tivrin Feed Topic",
      default: "remote",
      options: ["remote", "tech", "ai-ml", "finance", "freshers", "internships", "gulf", "global"],
    },
    limit: {
      type: "integer",
      label: "Max Roles Per Run",
      default: 10,
      min: 1,
      max: 30,
    },
    notionApiKey: {
      type: "string",
      label: "Notion Integration Secret",
      secret: true,
    },
    notionDatabaseId: {
      type: "string",
      label: "Notion Database ID",
    },
  },
  async run({ $ }) {
    const feedUrl = `https://tivrin.com/feeds/rss/${this.topic}.json`;
    const feedRes = await fetch(feedUrl, { headers: { accept: "application/feed+json" } });
    if (!feedRes.ok) throw new Error(`Tivrin feed returned HTTP ${feedRes.status}`);
    const feed = await feedRes.json();
    const jobs = (feed.items || []).slice(0, this.limit);

    const created = [];
    for (const item of jobs) {
      const meta = item._tivrin || {};
      const notionRes = await fetch("https://api.notion.com/v1/pages", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.notionApiKey}`,
          "Notion-Version": "2022-06-28",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          parent: { database_id: this.notionDatabaseId },
          properties: {
            Role: { title: [{ text: { content: item.title } }] },
            Company: { rich_text: [{ text: { content: meta.company || "Direct Employer" } }] },
            Location: { rich_text: [{ text: { content: meta.location || "Remote" } }] },
            Pay: { rich_text: [{ text: { content: meta.pay || "See portal" } }] },
            "Apply URL": { url: item.url },
          },
        }),
      });
      if (!notionRes.ok) {
        throw new Error(`Notion API returned HTTP ${notionRes.status}`);
      }
      created.push(item.url);
    }

    $.export("$summary", `Synced ${created.length} verified Tivrin ${this.topic} roles to Notion`);
    return { topic: this.topic, syncedCount: created.length, urls: created };
  },
});
