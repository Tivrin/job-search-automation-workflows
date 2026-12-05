// Code by Zapier — Filter & Format Tivrin RSS / JSON Feed Job Alerts
// Configure inputData: { title, link, description, keywords }
const title = String(inputData.title || "").trim();
const link = String(inputData.link || "").trim();
const description = String(inputData.description || "")
  .replace(/<[^>]+>/g, " ")
  .replace(/\s+/g, " ")
  .trim();

const keywords = String(inputData.keywords || "engineer,ai,remote")
  .split(",")
  .map((k) => k.trim().toLowerCase())
  .filter(Boolean);

const haystack = `${title} ${description}`.toLowerCase();
const matchedKeyword = keywords.find((k) => haystack.includes(k)) || "";

output = {
  matched: Boolean(matchedKeyword && link.startsWith("https://tivrin.com/")),
  matchedKeyword,
  cleanTitle: title,
  summary: description.slice(0, 260),
  url: link,
};
