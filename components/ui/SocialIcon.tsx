import type { SocialPlatform } from "@/lib/types";

export const SOCIAL_LABEL: Record<SocialPlatform, string> = {
  x: "X (Twitter)",
  instagram: "Instagram",
  linkedin: "LinkedIn",
  youtube: "YouTube",
  behance: "Behance",
  vimeo: "Vimeo",
};

/** Minimal monochrome brand glyphs (16px, currentColor). */
export function SocialIcon({ platform, className = "size-4" }: { platform: SocialPlatform; className?: string }) {
  const common = { className, viewBox: "0 0 24 24", fill: "currentColor", "aria-hidden": true } as const;
  switch (platform) {
    case "x":
      return (
        <svg {...common}>
          <path d="M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.33l4.37 5.77L17.75 3Zm-1.08 16.18h1.7L7.4 4.73H5.58l11.09 14.45Z" />
        </svg>
      );
    case "instagram":
      return (
        <svg {...common} fill="none" stroke="currentColor" strokeWidth={1.8}>
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case "linkedin":
      return (
        <svg {...common}>
          <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4V21H3V9.75ZM9.5 9.75h3.83v1.54h.06c.53-1 1.84-2.05 3.79-2.05 4.05 0 4.8 2.66 4.8 6.12V21h-4v-4.98c0-1.19-.02-2.72-1.66-2.72-1.66 0-1.92 1.3-1.92 2.63V21h-4V9.75Z" />
        </svg>
      );
    case "youtube":
      return (
        <svg {...common}>
          <path d="M22.5 7.2a2.8 2.8 0 0 0-2-2C18.8 4.75 12 4.75 12 4.75s-6.8 0-8.5.45a2.8 2.8 0 0 0-2 2A29 29 0 0 0 1.05 12c0 1.62.15 3.24.45 4.8a2.8 2.8 0 0 0 2 2c1.7.45 8.5.45 8.5.45s6.8 0 8.5-.45a2.8 2.8 0 0 0 2-2c.3-1.56.45-3.18.45-4.8 0-1.62-.15-3.24-.45-4.8ZM9.8 15.1V8.9l5.7 3.1-5.7 3.1Z" />
        </svg>
      );
    case "behance":
      return (
        <svg {...common}>
          <path d="M8.2 11.4c.9-.4 1.5-1.2 1.5-2.4 0-2.3-1.7-3-3.8-3H1v12h5.8c2.2 0 4.2-1 4.2-3.5 0-1.5-.7-2.7-2.8-3.1ZM3.6 8h2c.8 0 1.6.2 1.6 1.2 0 .9-.6 1.2-1.4 1.2H3.6V8Zm2.2 8H3.6v-3.6H6c1.1 0 1.8.5 1.8 1.7 0 1.3-.9 1.9-2 1.9ZM15.6 7.1h5.2V8.4h-5.2V7.1Zm2.7 2.4c-2.9 0-4.6 2-4.6 4.5 0 2.7 1.6 4.5 4.6 4.5 2.2 0 3.7-1 4.2-3.1h-2.3c-.2.8-1 1.2-1.8 1.2-1.4 0-2.1-.8-2.1-2.1h6.4c.1-2.9-1.3-5-4.4-5Zm-2 3.6c.1-1 .7-1.7 1.9-1.7 1.1 0 1.7.6 1.8 1.7h-3.7Z" />
        </svg>
      );
    case "vimeo":
      return (
        <svg {...common}>
          <path d="M22 7.4c-.1 2-1.5 4.7-4.2 8.2-2.8 3.6-5.1 5.4-7.1 5.4-1.2 0-2.3-1.1-3.1-3.4L6 11.4c-.6-2.2-1.2-3.4-1.9-3.4-.1 0-.7.3-1.6 1L1.6 7.7l3-2.6C6 4 7 3.3 7.7 3.3c1.6-.2 2.6.9 3 3.3.4 2.6.7 4.2.8 4.8.5 2.2 1 3.3 1.5 3.3.4 0 1.1-.7 2-2.1.9-1.4 1.4-2.5 1.5-3.2.1-1.2-.4-1.9-1.5-1.9-.5 0-1 .1-1.6.4 1-3.4 3.1-5.1 6.1-5 2.2.1 3.3 1.5 3.2 4.5Z" />
        </svg>
      );
  }
}
