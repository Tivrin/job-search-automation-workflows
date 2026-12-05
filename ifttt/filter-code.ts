// IFTTT Pro Filter Code — Keep only target role keywords from Tivrin RSS feeds
// Paste into IFTTT Applet -> Filter Code step
const ALLOWED_KEYWORDS = ["engineer", "ai", "ml", "data", "product", "finance", "remote"];
const BLOCKED_KEYWORDS = ["unpaid"];

export function shouldDeliverTivrinAlert(entryTitle: string, entryContent: string): boolean {
  const text = `${entryTitle} ${entryContent}`.toLowerCase();
  if (BLOCKED_KEYWORDS.some((word) => text.includes(word))) return false;
  return ALLOWED_KEYWORDS.some((word) => text.includes(word));
}
