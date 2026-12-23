import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import { Geist_Mono, Inter } from "next/font/google";
import { Providers } from "@/components/providers/Providers";
import { getSiteContent } from "@/lib/content";
import { iconImage, siteUrl } from "@/lib/utils";
import "./globals.css";

// Inter (with optical sizing) for everything — the clean, SF-like look Surya asked for.
const inter = Inter({ subsets: ["latin"], axes: ["opsz"], variable: "--font-inter", display: "swap" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", display: "swap" });

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getSiteContent();
  const shareImage = settings.ogImage ? `${settings.ogImage}?w=1200&h=630&fit=crop&auto=format` : "/og";
  return {
    metadataBase: new URL(siteUrl()),
    title: settings.seoTitle,
    description: settings.seoDescription,
    alternates: { canonical: "/" },
    // Icon uploaded in the CMS, otherwise the built-in one.
    icons: settings.siteIcon
      ? { icon: { url: iconImage(settings.siteIcon, 192), sizes: "192x192", type: "image/png" }, apple: iconImage(settings.siteIcon, 180) }
      : { icon: { url: "/icon.svg", sizes: "any", type: "image/svg+xml" } },
    openGraph: {
      type: "website",
      url: "/",
      siteName: settings.studioName,
      title: settings.seoTitle,
      description: settings.seoDescription,
      images: [{ url: shareImage, width: 1200, height: 630, alt: settings.seoTitle }],
    },
    twitter: { card: "summary_large_image", title: settings.seoTitle, description: settings.seoDescription, images: [shareImage] },
    robots: { index: true, follow: true, "max-image-preview": "large" },
  };
}

export const viewport: Viewport = {
  themeColor: "#f7f7f7",
  width: "device-width",
  initialScale: 1,
};

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${mono.variable}`} data-theme="light" suppressHydrationWarning>
      <body>
        <a
          href="#main"
          className="fixed left-4 top-4 z-[200] -translate-y-20 rounded-full bg-fg px-4 py-2 text-sm text-bg transition-transform focus:translate-y-0"
        >
          Skip to content
        </a>
        <Providers>{children}</Providers>
        {/* Turn on in Vercel → Analytics, then set NEXT_PUBLIC_ENABLE_ANALYTICS=1 */}
        {process.env.NEXT_PUBLIC_ENABLE_ANALYTICS === "1" && <Analytics />}
      </body>
    </html>
  );
}
