import type { PortableTextBlock } from "next-sanity";
import type { Category } from "./categories";

/** A video the CMS hands us: MP4 (required in CMS), optional WebM, poster image. */
export type VideoAsset = {
  mp4?: string | null;
  webm?: string | null;
  poster?: string | null;
  alt?: string | null;
};

/** Colours for the animated placeholder shown until a real video exists. */
export type PlaceholderPalette = [string, string, string];

export type SocialPlatform = "x" | "instagram" | "linkedin" | "youtube" | "behance" | "vimeo";

export type SiteSettings = {
  studioName: string;
  seoTitle: string;
  seoDescription: string;
  ogImage?: string | null;
  siteIcon?: string | null;
  socials: { platform: SocialPlatform; url: string }[];
  calLink?: string | null;
  contactEmail?: string | null;
};

export type ClientLogo = { name: string; logo?: string | null; url?: string | null };

export type HeroContent = {
  headline: string;
  subheadline: string;
  /** Short status shown as a pill, e.g. "Taking projects for March". Empty = hidden. */
  availability?: string | null;
  /** What Surya edits, shown in the hero label. */
  disciplines: string[];
  ctaLabel: string;
  clientLogos: ClientLogo[];
  showreel: VideoAsset;
  showreelLabel: string;
  showreelFullUrl?: string | null;
};

export type CaseStudy = {
  id: string;
  title: string;
  slug: string;
  summary: string;
  /** Optional short loop for hover. Falls back to `film`. */
  preview: VideoAsset;
  /** The full video: muted on hover, with sound in the pop-up. */
  film?: VideoAsset | null;
  fullVideoUrl?: string | null;
  brief?: string | null;
  whatWeMade: string[];
  outcome?: string | null;
  client?: string | null;
  year?: string | null;
  category?: Category | null;
  /** Running time shown in timecode style, e.g. "1:30". */
  duration?: string | null;
  /** Still frames shown on the project page. */
  stills: string[];
  /** Two frames for the before/after slider (e.g. log footage vs graded). */
  beforeAfter?: BeforeAfter | null;
  palette?: PlaceholderPalette;
};

export type BeforeAfter = { before: string; after: string; beforeLabel: string; afterLabel: string };

export type Testimonial = {
  id: string;
  name: string;
  role?: string | null;
  company?: string | null;
  quote: string;
  /** Portrait photo of the client. */
  photo?: string | null;
  location?: string | null;
  /** Optional short vertical clip of the client speaking. */
  video: VideoAsset;
  palette?: PlaceholderPalette;
};

export type ProcessStep = { title: string; duration: string; description: string };

export type ProcessContent = { title: string; steps: ProcessStep[] };

export type FaqItem = {
  id: string;
  question: string;
  /** Portable text from Sanity, or plain paragraphs for placeholder content. */
  answer: PortableTextBlock[] | string[];
};

export type CtaContent = {
  headlineStart: string;
  headlineEnd: string;
  body: string;
  ctaLabel: string;
};

export type SiteContent = {
  settings: SiteSettings;
  hero: HeroContent;
  work: CaseStudy[];
  process: ProcessContent;
  faqs: FaqItem[];
  testimonials: Testimonial[];
  cta: CtaContent;
  /** true when the content came from Sanity, false when it is the built-in placeholder. */
  fromCms: boolean;
};
