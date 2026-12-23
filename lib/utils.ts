import type { CaseStudy, VideoAsset } from "./types";

/** What a work card plays on hover: the short preview if there is one, otherwise the main video. */
export function cardVideo(item: Pick<CaseStudy, "preview" | "film">): VideoAsset {
  const p = item.preview ?? {};
  const f = item.film ?? {};
  if (p.mp4 || p.webm) return { ...p, poster: p.poster ?? f.poster };
  if (f.mp4 || f.webm) return f;
  return { ...p, poster: p.poster ?? f.poster };
}

export function cn(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

export type EmbedInfo = { provider: "youtube" | "vimeo"; id: string; embedUrl: string; thumbnail?: string };

/** Turn a pasted YouTube/Vimeo link into a privacy-friendly embed URL. */
export function parseVideoUrl(url?: string | null): EmbedInfo | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\.|^m\./, "");
    let yt: string | null = null;
    if (host === "youtu.be") yt = u.pathname.slice(1);
    else if (host.endsWith("youtube.com") || host === "youtube-nocookie.com") {
      yt = u.searchParams.get("v") ?? u.pathname.match(/\/(?:embed|shorts|live)\/([^/?]+)/)?.[1] ?? null;
    }
    if (yt && /^[\w-]{6,20}$/.test(yt)) {
      return {
        provider: "youtube",
        id: yt,
        embedUrl: `https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&rel=0&modestbranding=1&playsinline=1&iv_load_policy=3`,
        thumbnail: `https://i.ytimg.com/vi/${yt}/maxresdefault.jpg`,
      };
    }
    if (host.endsWith("vimeo.com")) {
      const m = u.pathname.match(/\/(?:video\/)?(\d+)(?:\/([\w]+))?/);
      if (m) {
        const hash = m[2] ?? u.searchParams.get("h");
        const h = hash ? `&h=${hash}` : "";
        return {
          provider: "vimeo",
          id: m[1],
          embedUrl: `https://player.vimeo.com/video/${m[1]}?autoplay=1&title=0&byline=0&portrait=0&dnt=1${h}`,
        };
      }
    }
  } catch {
    return null;
  }
  return null;
}

/** Ask the Sanity image CDN for a right-sized (never enlarged), modern-format image. Leaves other URLs alone. */
export function sizedImage(url: string | null | undefined, width: number) {
  if (!url) return undefined;
  if (!url.includes("cdn.sanity.io/images")) return url;
  const sep = url.includes("?") ? "&" : "?";
  return `${url}${sep}w=${width}&fit=max&auto=format&q=80`;
}

/** Square PNG for browser tabs and home screens, cut from the icon uploaded in the CMS. */
export function iconImage(url: string, size: number) {
  return `${url}?w=${size}&h=${size}&fit=crop&fm=png`;
}

/** Render **bold** in plain placeholder strings without pulling in a markdown parser. */
export function splitBold(text: string) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part) =>
    part.startsWith("**") && part.endsWith("**") ? { bold: true, text: part.slice(2, -2) } : { bold: false, text: part },
  );
}

export function siteUrl() {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}
