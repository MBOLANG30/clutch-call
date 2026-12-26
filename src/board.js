export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}

export function parseBoard(value) {
  try {
    const rows = JSON.parse(value);
    return Array.isArray(rows) ? rows.filter((row) => row && typeof row.name === "string" && typeof row.score === "number" && Number.isFinite(row.score)) : [];
  } catch {
    return [];
  }
}

export function addScore(rows, entry) {
  return [...rows, entry].sort((a, b) => b.score - a.score).slice(0, 10);
}

export function topRows(rows, count) {
  return rows.slice(0, count);
}