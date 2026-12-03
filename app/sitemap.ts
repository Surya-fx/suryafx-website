import type { MetadataRoute } from "next";
import { getSiteContent } from "@/lib/content";
import { siteUrl } from "@/lib/utils";

// Only real pages: home + one page per real (CMS) project. Sample projects are not listed.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const { work, fromCms } = await getSiteContent();
  return [
    { url: `${base}/`, changeFrequency: "weekly", priority: 1 },
    ...(fromCms ? work.map((w) => ({ url: `${base}/work/${w.slug}`, changeFrequency: "monthly" as const, priority: 0.7 })) : []),
  ];
}
