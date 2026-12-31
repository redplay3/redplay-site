// Use a single source of truth for the article, home feed and archive.
export type NewsSeries = "Корея" | "4game";

export function newsSeries(row: {category:string;slug:string}): NewsSeries | null {
  if (row.category !== "updates") return null;
  const match = /^lineage-2-(korea|4game)-update-\d{4}-\d{2}-\d{2}(?:-[a-z0-9-]+)?$/.exec(row.slug);
  if (!match) return null;
  return match[1] === "4game" ? "4game" : "Корея";
}

export function allowedIssueLink(url:string, series:NewsSeries) {
  try {
    const target = new URL(url);
    return target.protocol === "https:" && !target.username && !target.password && (
      /^(?:(?:[a-z0-9-]+\.)*4game\.com|4ga\.me|(?:www\.)?redplay\.stream)$/.test(target.hostname) ||
      (series === "4game" && /^(?:[a-z0-9-]+\.)*l2central\.info$/.test(target.hostname))
    );
  } catch {
    return false;
  }
}
