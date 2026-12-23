import { orderRankField, orderRankOrdering } from "@sanity/orderable-document-list";
import { defineArrayMember, defineField, defineType, type UrlRule } from "sanity";
import { CATEGORY_OPTIONS, categoryMeta } from "../../lib/categories";
import { videoField } from "./videoField";

const videoUrlRule = (rule: UrlRule) =>
  rule.uri({ scheme: ["https"] }).custom((v?: string) => {
    if (!v) return true;
    return /youtube.com|youtu.be|vimeo.com/.test(v) ? true : "Paste a YouTube or Vimeo link.";
  });

/* ─────────────── Site settings (singleton) ─────────────── */
export const siteSettings = defineType({
  name: "siteSettings",
  title: "Site settings",
  type: "document",
  fields: [
    defineField({ name: "studioName", title: "Studio name", type: "string", description: "Shown in the top-left pill.", validation: (r) => r.required().max(24) }),
    defineField({ name: "seoTitle", title: "Google title", type: "string", description: "The title in Google results and browser tabs (~60 characters).", validation: (r) => r.max(70) }),
    defineField({ name: "seoDescription", title: "Google description", type: "text", rows: 3, description: "One or two sentences (~155 characters).", validation: (r) => r.max(200) }),
    defineField({
      name: "siteIcon",
      title: "Site icon (profile picture)",
      type: "image",
      options: { accept: "image/png,image/jpeg,image/webp" },
      description: "The small picture next to your site name in browser tabs, Google and chat apps. Square PNG or JPG, at least 512×512, filled to the corners. Leave empty to use the black S.",
    }),
    defineField({ name: "ogImage", title: "Share image", type: "image", description: "Shown when the site is shared on WhatsApp, X, LinkedIn… 1200×630. Leave empty to use an auto-generated one." }),
    defineField({
      name: "socials",
      title: "Social links",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "social",
          fields: [
            defineField({
              name: "platform",
              type: "string",
              options: { list: ["x", "instagram", "linkedin", "youtube", "behance", "vimeo"], layout: "dropdown" },
              validation: (r) => r.required(),
            }),
            defineField({ name: "url", title: "Link", type: "url", validation: (r) => r.required() }),
          ],
          preview: { select: { title: "platform", subtitle: "url" } },
        }),
      ],
    }),
    defineField({ name: "calLink", title: "Cal.com link", type: "string", description: 'The part after cal.com/, e.g. "surya/30min". Leave empty to hide the calendar.' }),
    defineField({ name: "contactEmail", title: "Contact email", type: "string", validation: (r) => r.email() }),
  ],
  preview: { prepare: () => ({ title: "Site settings" }) },
});

/* ─────────────── Hero + showreel (singleton) ─────────────── */
export const hero = defineType({
  name: "hero",
  title: "Hero & showreel",
  type: "document",
  groups: [
    { name: "text", title: "Text", default: true },
    { name: "showreel", title: "Showreel" },
    { name: "logos", title: "Client logos" },
  ],
  fields: [
    defineField({ name: "headline", type: "text", rows: 2, group: "text", description: "Big centred headline. Press Enter for a new line. Put a word between *asterisks* to show it in light grey, e.g. Now get it *seen.*", validation: (r) => r.required().max(90) }),
    defineField({ name: "subheadline", title: "Intro", type: "text", rows: 3, group: "text", validation: (r) => r.max(240) }),
    defineField({ name: "availability", title: "Availability", type: "string", group: "text", description: "Short status pill, e.g. \"Taking projects for March\". Leave empty to hide it.", validation: (r) => r.max(40) }),
    defineField({
      name: "disciplines",
      title: "What you edit",
      type: "array",
      group: "text",
      of: [defineArrayMember({ type: "string" })],
      options: { layout: "tags" },
      description: "Shown above the headline, e.g. Commercials, YouTube, Music videos.",
    }),
    defineField({ name: "ctaLabel", title: "Button text", type: "string", group: "text", validation: (r) => r.max(32) }),
    videoField({
      name: "showreel",
      title: "Showreel video",
      group: "showreel",
      maxMb: 8,
      description: "The big looping video that fills the screen. 15–60 seconds, 1920px wide.",
    }),
    defineField({ name: "showreelLabel", title: "Showreel title", type: "string", group: "showreel", initialValue: "Showreel", description: "e.g. \"Showreel 2026\"", validation: (r) => r.max(30) }),
    defineField({
      name: "showreelFullUrl",
      title: "Full showreel link (optional)",
      type: "url",
      group: "showreel",
      description: 'YouTube or Vimeo link. Adds a "Play full reel" button that opens it with sound.',
      validation: (r) => videoUrlRule(r),
    }),
    defineField({
      name: "clientLogos",
      title: "Client logos",
      type: "array",
      group: "logos",
      description: "The \"Trusted by\" strip under the hero buttons. Only add clients who agreed to be shown.",
      of: [
        defineArrayMember({
          type: "object",
          name: "clientLogo",
          fields: [
            defineField({ name: "name", type: "string", validation: (r) => r.required() }),
            defineField({ name: "logo", type: "image", description: "SVG or transparent PNG. Without a logo the name is shown as text." }),
            defineField({ name: "url", type: "url" }),
          ],
          preview: { select: { title: "name", media: "logo" } },
        }),
      ],
    }),
  ],
  preview: { prepare: () => ({ title: "Hero & showreel" }) },
});

/* ─────────────── Case study (orderable collection) ─────────────── */
export const caseStudy = defineType({
  name: "caseStudy",
  title: "Case study",
  type: "document",
  orderings: [orderRankOrdering],
  groups: [
    { name: "card", title: "Card", default: true },
    { name: "details", title: "Pop-up details" },
  ],
  fields: [
    orderRankField({ type: "caseStudy" }),
    defineField({ name: "title", type: "string", group: "card", description: "Project name, e.g. \"Night Run\".", validation: (r) => r.required().max(80) }),
    defineField({ name: "slug", type: "slug", group: "card", options: { source: "title", maxLength: 64 }, validation: (r) => r.required() }),
    defineField({ name: "summary", title: "Card description", type: "text", rows: 3, group: "card", description: "1–2 sentences under the card.", validation: (r) => r.required().max(200) }),
    videoField({
      name: "film",
      title: "Video",
      group: "card",
      maxMb: 40,
      required: false,
      description:
        "The full video (MP4) + a poster frame. It plays silently when someone hovers the card, and with sound when they click it. Compress it first (see the editing guide) — aim for under 40 MB.",
    }),
    videoField({
      name: "previewVideo",
      title: "Short preview loop (optional)",
      group: "card",
      maxMb: 6,
      required: false,
      description: "Only if you want a different 5–10 second clip on hover. Leave empty to use the main video.",
    }),
    defineField({
      name: "fullVideoUrl",
      title: "YouTube / Vimeo link (optional)",
      type: "url",
      group: "card",
      description: "Use this instead of uploading the video, if it's on YouTube or Vimeo (unlisted is fine).",
      validation: (r) => videoUrlRule(r),
    }),
    defineField({
      name: "category",
      type: "string",
      group: "card",
      options: { list: CATEGORY_OPTIONS, layout: "radio" },
      description: "Sets the colour tag and the filter the project appears under.",
      validation: (r) => r.required(),
    }),
    defineField({ name: "duration", title: "Running time", type: "string", group: "card", description: "e.g. 0:45 or 3:48", validation: (r) => r.max(16) }),
    defineField({ name: "year", type: "string", group: "card", validation: (r) => r.max(4) }),
    defineField({ name: "client", type: "string", group: "card" }),
    defineField({ name: "featured", title: "Show on the website", type: "boolean", group: "card", initialValue: true }),
    defineField({ name: "brief", title: "The brief", type: "text", rows: 4, group: "details" }),
    defineField({
      name: "whatWeMade",
      title: "What I did",
      type: "array",
      group: "details",
      of: [defineArrayMember({ type: "string" })],
      options: { layout: "tags" },
      description: "e.g. Edit, Colour grade, Sound design",
    }),
    defineField({ name: "outcome", title: "The outcome", type: "text", rows: 4, group: "details", description: "Real results only — views, reach, sign-ups…" }),
    defineField({
      name: "beforeAfter",
      title: "Before / after",
      type: "object",
      group: "details",
      description: "Two frames from the same moment, e.g. flat log footage vs your grade. Shows a drag slider on the project page.",
      fields: [
        defineField({ name: "before", type: "image", options: { hotspot: true } }),
        defineField({ name: "after", type: "image", options: { hotspot: true } }),
        defineField({ name: "beforeLabel", type: "string", initialValue: "Log footage" }),
        defineField({ name: "afterLabel", type: "string", initialValue: "Final grade" }),
      ],
    }),
    defineField({
      name: "stills",
      title: "Stills",
      type: "array",
      group: "details",
      description: "Up to 8 frames from the video, shown on the project page.",
      of: [defineArrayMember({ type: "image", options: { hotspot: true } })],
      options: { layout: "grid" },
      validation: (r) => r.max(8),
    }),
  ],
  preview: {
    select: { title: "title", subtitle: "category", media: "film.poster", featured: "featured" },
    prepare: ({ title, subtitle, media, featured }) => ({
      title,
      subtitle: `${featured === false ? "Hidden · " : ""}${categoryMeta(subtitle)?.label ?? ""}`,
      media,
    }),
  },
});

/* ─────────────── Process (singleton) ─────────────── */
export const processSection = defineType({
  name: "processSection",
  title: "Process",
  type: "document",
  fields: [
    defineField({ name: "title", type: "string", initialValue: "From raw footage to final cut", validation: (r) => r.max(60) }),
    defineField({
      name: "steps",
      type: "array",
      description: "The steps of \"How we make it\", in this order. Up to 10 steps.",
      validation: (r) => r.max(10),
      of: [
        defineArrayMember({
          type: "object",
          name: "step",
          fields: [
            defineField({ name: "title", type: "string", validation: (r) => r.required().max(36) }),
            defineField({ name: "duration", title: "When", type: "string", description: "e.g. Day 1 or Day 2–3", validation: (r) => r.max(16) }),
            defineField({ name: "description", type: "text", rows: 3, validation: (r) => r.max(260) }),
          ],
          preview: { select: { title: "title", subtitle: "duration" } },
        }),
      ],
    }),
  ],
  preview: { prepare: () => ({ title: "Process" }) },
});

/* ─────────────── Testimonials (orderable collection) ─────────────── */
export const testimonial = defineType({
  name: "testimonial",
  title: "Testimonial",
  type: "document",
  orderings: [orderRankOrdering],
  fields: [
    orderRankField({ type: "testimonial" }),
    defineField({ name: "name", type: "string", validation: (r) => r.required().max(40) }),
    defineField({ name: "role", type: "string", validation: (r) => r.max(40) }),
    defineField({ name: "company", type: "string", validation: (r) => r.max(40) }),
    defineField({ name: "location", type: "string", description: "e.g. New York", validation: (r) => r.max(40) }),
    defineField({ name: "photo", type: "image", options: { hotspot: true }, description: "Portrait photo of the client (shown next to the quote)." }),
    defineField({ name: "quote", type: "text", rows: 3, description: "Their words, exactly. 1–2 sentences.", validation: (r) => r.required().max(220) }),
    videoField({
      name: "video",
      title: "Video quote (optional)",
      maxMb: 4,
      required: false,
      description: "A 5–15 second vertical clip (9:16) of the client speaking. Plays muted; visitors tap for sound. A poster image alone also works.",
    }),
  ],
  preview: { select: { title: "name", subtitle: "company", media: "photo" } },
});

/* ─────────────── FAQ (orderable collection) ─────────────── */
export const faq = defineType({
  name: "faq",
  title: "FAQ",
  type: "document",
  orderings: [orderRankOrdering],
  fields: [
    orderRankField({ type: "faq" }),
    defineField({ name: "question", type: "string", validation: (r) => r.required().max(120) }),
    defineField({
      name: "answer",
      type: "array",
      of: [
        defineArrayMember({
          type: "block",
          styles: [{ title: "Normal", value: "normal" }],
          lists: [],
          marks: { decorators: [{ title: "Bold", value: "strong" }], annotations: [] },
        }),
      ],
      validation: (r) => r.required(),
    }),
  ],
  preview: { select: { title: "question" } },
});

/* ─────────────── Closing CTA (singleton) ─────────────── */
export const ctaSection = defineType({
  name: "ctaSection",
  title: "Closing section",
  type: "document",
  fields: [
    defineField({ name: "headlineStart", title: "Headline (bright part)", type: "string", initialValue: "Let's make something" }),
    defineField({ name: "headlineEnd", title: "Headline (faded part)", type: "string", initialValue: "worth watching." }),
    defineField({ name: "body", type: "text", rows: 3 }),
    defineField({ name: "ctaLabel", title: "Button text", type: "string" }),
  ],
  preview: { prepare: () => ({ title: "Closing section" }) },
});

export const schemaTypes = [siteSettings, hero, caseStudy, processSection, testimonial, faq, ctaSection];
export const singletonTypes = new Set(["siteSettings", "hero", "processSection", "ctaSection"]);
