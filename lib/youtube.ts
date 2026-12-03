import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { CaseStudy } from "./types";
import { parseVideoUrl } from "./utils";

export type ViewCounts = Record<string, number>;

/**
 * Live YouTube view counts for case studies whose full video is on YouTube.
 * Needs YOUTUBE_API_KEY (YouTube Data API v3). Without it, returns {} and no counts show.
 * Cached for an hour so the API quota stays tiny.
 */
async function fetchViews(ids: string[]): Promise<ViewCounts> {
  "use cache";
  cacheTag("youtube");
  cacheLife("hours");

  const key = process.env.YOUTUBE_API_KEY;
  if (!key || ids.length === 0) return {};
  try {
    const url = `https://www.googleapis.com/youtube/v3/videos?part=statistics&id=${ids.slice(0, 50).join(",")}&key=${encodeURIComponent(key)}`;
    const res = await fetch(url);
    if (!res.ok) return {};
    const data = (await res.json()) as { items?: { id: string; statistics?: { viewCount?: string } }[] };
    const out: ViewCounts = {};
    for (const item of data.items ?? []) {
      const n = Number(item.statistics?.viewCount);
      if (Number.isFinite(n)) out[item.id] = n;
    }
    return out;
  } catch {
    return {};
  }
}

/** Map of case-study id → view count (only for YouTube videos the API returned). */
export async function getWorkViews(work: CaseStudy[]): Promise<ViewCounts> {
  const pairs = work
    .map((w) => ({ id: w.id, embed: parseVideoUrl(w.fullVideoUrl) }))
    .filter((p) => p.embed?.provider === "youtube") as { id: string; embed: { id: string } }[];
  if (pairs.length === 0) return {};
  const byVideo = await fetchViews([...new Set(pairs.map((p) => p.embed.id))].sort());
  const out: ViewCounts = {};
  for (const p of pairs) if (byVideo[p.embed.id] !== undefined) out[p.id] = byVideo[p.embed.id];
  return out;
}

export function formatViews(n?: number) {
  if (n === undefined) return null;
  return `${new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(n)} views`;
}
