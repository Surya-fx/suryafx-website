import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { placeholderContent as ph } from "@/content/placeholder";
import { sanityClient } from "@/sanity/lib/client";
import { siteQuery } from "@/sanity/lib/queries";
import type { CaseStudy, CtaContent, FaqItem, HeroContent, ProcessContent, SiteContent, SiteSettings, Testimonial } from "./types";

export const CONTENT_TAG = "sanity";

type Raw = {
  settings: Partial<SiteSettings> | null;
  hero: Partial<HeroContent> | null;
  work: CaseStudy[] | null;
  process: Partial<ProcessContent> | null;
  faqs: FaqItem[] | null;
  testimonials: Testimonial[] | null;
  cta: Partial<CtaContent> | null;
};

/** Use the CMS value when it is filled in, otherwise the placeholder. */
function pick<T>(cms: T | null | undefined, fallback: T): T {
  if (cms === null || cms === undefined) return fallback;
  if (typeof cms === "string" && cms.trim() === "") return fallback;
  return cms;
}

function merge(raw: Raw): SiteContent {
  const s = raw.settings ?? {};
  const h = raw.hero ?? {};
  const c = raw.cta ?? {};
  return {
    fromCms: true,
    settings: {
      studioName: pick(s.studioName, ph.settings.studioName),
      seoTitle: pick(s.seoTitle, ph.settings.seoTitle),
      seoDescription: pick(s.seoDescription, ph.settings.seoDescription),
      ogImage: s.ogImage ?? null,
      siteIcon: s.siteIcon ?? null,
      socials: (s.socials ?? []).filter((x) => x?.url),
      calLink: s.calLink ?? null,
      contactEmail: s.contactEmail ?? null,
    },
    hero: {
      headline: pick(h.headline, ph.hero.headline),
      subheadline: pick(h.subheadline, ph.hero.subheadline),
      // Empty availability in the CMS hides the pill, so no placeholder fallback here.
      availability: raw.hero ? (h.availability ?? null) : ph.hero.availability,
      disciplines: h.disciplines && h.disciplines.length > 0 ? h.disciplines : ph.hero.disciplines,
      ctaLabel: pick(h.ctaLabel, ph.hero.ctaLabel),
      clientLogos: h.clientLogos && h.clientLogos.length > 0 ? h.clientLogos.filter((l) => l?.name) : ph.hero.clientLogos,
      showreel: h.showreel ?? ph.hero.showreel,
      showreelLabel: pick(h.showreelLabel, ph.hero.showreelLabel),
      showreelFullUrl: h.showreelFullUrl ?? null,
    },
    // An empty dataset (fresh setup) shows the samples; once one case study exists, only real ones show.
    work: raw.work && raw.work.length > 0 ? raw.work.map((w) => ({ ...w, stills: w.stills ?? [], whatWeMade: w.whatWeMade ?? [] })) : ph.work,
    testimonials: raw.testimonials && raw.testimonials.length > 0 ? raw.testimonials.map((t) => ({ ...t, video: t.video ?? {} })) : [], // optional section: hidden until real testimonials exist
    process: {
      title: pick(raw.process?.title, ph.process.title),
      steps: raw.process?.steps && raw.process.steps.length > 0 ? raw.process.steps.filter((s) => s?.title) : ph.process.steps,
    },
    faqs: raw.faqs && raw.faqs.length > 0 ? raw.faqs : ph.faqs,
    cta: {
      headlineStart: pick(c.headlineStart, ph.cta.headlineStart),
      headlineEnd: pick(c.headlineEnd, ph.cta.headlineEnd),
      body: pick(c.body, ph.cta.body),
      ctaLabel: pick(c.ctaLabel, ph.cta.ctaLabel),
    },
  };
}

/**
 * All site content, cached by Next.js and tagged so the Sanity webhook
 * (/api/revalidate) can refresh it seconds after Surya presses Publish.
 */
export async function getSiteContent(): Promise<SiteContent> {
  "use cache";
  cacheTag(CONTENT_TAG);
  cacheLife("hours"); // safety net if the webhook is missing: refresh at least hourly

  if (!sanityClient) return ph;

  try {
    const raw = await sanityClient.fetch<Raw>(siteQuery);
    return merge(raw);
  } catch (error) {
    console.error("[content] Sanity fetch failed, using placeholder content", error);
    return ph;
  }
}

/** Current year for the footer, cached so the page can still be prerendered. */
export async function currentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}
