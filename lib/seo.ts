import type { PortableTextBlock } from "next-sanity";
import type { FaqItem, SiteContent } from "./types";
import { parseVideoUrl, siteUrl } from "./utils";

function answerText(answer: FaqItem["answer"]) {
  if (answer.length > 0 && typeof answer[0] === "string") return (answer as string[]).join("\n\n").replace(/\*\*/g, "");
  return (answer as PortableTextBlock[])
    .map((b) => (Array.isArray(b.children) ? b.children.map((c) => ("text" in c ? String(c.text) : "")).join("") : ""))
    .join("\n\n");
}

/** ProfessionalService + FAQPage + VideoObject (only for videos that really exist). */
export function structuredData({ settings, work, faqs, fromCms }: SiteContent) {
  const url = siteUrl();
  const sameAs = settings.socials.map((s) => s.url);

  const graph: Record<string, unknown>[] = [
    {
      "@type": "ProfessionalService",
      "@id": `${url}/#studio`,
      name: settings.studioName,
      url,
      description: settings.seoDescription,
      ...(settings.contactEmail ? { email: settings.contactEmail } : {}),
      ...(sameAs.length ? { sameAs } : {}),
    },
    {
      "@type": "FAQPage",
      mainEntity: faqs.map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: { "@type": "Answer", text: answerText(f.answer) },
      })),
    },
  ];

  // Sample projects are never described to search engines as real videos.
  if (fromCms) {
    for (const w of work) {
      const embed = parseVideoUrl(w.fullVideoUrl);
      const thumb = w.preview.poster ?? embed?.thumbnail;
      if (!embed || !thumb) continue;
      graph.push({
        "@type": "VideoObject",
        name: w.title,
        description: w.summary,
        thumbnailUrl: thumb,
        embedUrl: embed.embedUrl.split("?")[0],
        ...(w.year ? { uploadDate: `${w.year}-01-01` } : {}),
        creator: { "@id": `${url}/#studio` },
      });
    }
  }

  return { "@context": "https://schema.org", "@graph": graph };
}
