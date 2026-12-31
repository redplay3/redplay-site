// CMS convention shared by the Korean news workflow and the magazine feed.
export function isKoreaIssue(row: {category:string;slug:string}) {
  return row.category === "updates" && /^lineage-2-korea-update-\d{4}-\d{2}-\d{2}(?:-[a-z0-9-]+)?$/.test(row.slug);
}

export function allowedIssueLink(url:string) {
  try {
    const target = new URL(url);
    return target.protocol === "https:" && !target.username && !target.password &&
      /^(?:(?:[a-z0-9-]+\.)*4game\.com|4ga\.me|(?:www\.)?redplay\.stream)$/.test(target.hostname);
  } catch {
    return false;
  }
}
