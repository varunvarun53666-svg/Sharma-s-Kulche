import type { Review } from "./reviews";

export async function callSheet(payload: Record<string, unknown>) {
  const url = process.env["APPS_SCRIPT_URL"];
  const secret = process.env["APPS_SCRIPT_SECRET"];
  if (!url || !secret) throw new Error("not_configured");
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ ...payload, secret }),
    redirect: "follow",
  });
  const json = (await res.json()) as { ok?: boolean; error?: string };
  if (!json.ok) throw new Error(json.error ?? "sheet_error");
}

let cache: { at: number; data: Review[] } | null = null;

export async function readSheetReviews(): Promise<Review[]> {
  if (cache && Date.now() - cache.at < 5 * 60_000) return cache.data;
  const url = process.env["APPS_SCRIPT_URL"];
  if (!url) return [];
  try {
    const res = await fetch(url, { redirect: "follow" });
    const rows = (await res.json()) as Array<{ name: unknown; branch: unknown; rating: unknown; comment: unknown; timestamp: unknown }>;
    const data: Review[] = rows.map((r, i) => ({
      id: `${String(r.timestamp)}-${i}`,
      name: String(r.name),
      branch: String(r.branch),
      rating: Number(r.rating),
      comment: String(r.comment),
      created_at: String(r.timestamp),
    }));
    cache = { at: Date.now(), data };
    return data;
  } catch {
    return cache?.data ?? [];
  }
}