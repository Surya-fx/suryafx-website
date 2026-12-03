import { Mail } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { SOCIAL_LABEL, SocialIcon } from "@/components/ui/SocialIcon";
import { currentYear } from "@/lib/content";
import type { CtaContent, SiteSettings } from "@/lib/types";

const SECTIONS = [
  { href: "#top", label: "Home" },
  { href: "#work", label: "Works" },
  { href: "#process", label: "Process" },
  { href: "#faq", label: "FAQ" },
  { href: "#contact", label: "Contact" },
];

/** Black footer: name + one big line, Sections and Get in touch columns, © and back to top. */
export async function FooterCta({ cta, settings, base = "" }: { cta: CtaContent; settings: SiteSettings; base?: string }) {
  const year = await currentYear();
  const label = "font-mono text-[11px] uppercase tracking-[0.14em] text-white/40";
  return (
    <footer className="bg-ink text-white">
      <div className="container-site pb-10 pt-24 md:pt-28">
        <div className="grid gap-16 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <p className="font-display text-[26px] text-white">{settings.studioName}</p>
            <p className="font-display mt-10 max-w-[16ch] text-[clamp(2rem,4vw,3.25rem)] text-white">
              {cta.headlineStart} <span className="text-white/45">{cta.headlineEnd}</span>
            </p>
          </Reveal>

          <div className="grid grid-cols-2 gap-10 sm:gap-16 lg:col-span-5 lg:justify-items-end">
            <nav aria-label="Footer">
              <p className={label}>Sections</p>
              <ul className="mt-5 space-y-3 text-[16px]">
                {SECTIONS.map((s) => (
                  <li key={s.href}>
                    <a href={base + s.href} className="text-white/85 transition-colors hover:text-white">
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <div>
              <p className={label}>Get in touch</p>
              <ul className="mt-5 space-y-3 text-[16px]">
                {settings.contactEmail && (
                  <li>
                    <a href={`mailto:${settings.contactEmail}`} className="inline-flex items-center gap-2.5 text-white/85 transition-colors hover:text-white">
                      <Mail className="size-4" strokeWidth={1.75} aria-hidden />
                      Gmail
                    </a>
                  </li>
                )}
                {settings.socials.map((s) => (
                  <li key={s.platform + s.url}>
                    <a href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2.5 text-white/85 transition-colors hover:text-white">
                      <SocialIcon platform={s.platform} className="size-4" />
                      {SOCIAL_LABEL[s.platform].replace(" (Twitter)", "")}
                    </a>
                  </li>
                ))}
              </ul>
              {settings.contactEmail && (
                <a href={`mailto:${settings.contactEmail}`} className="mt-6 block break-all text-[14px] text-white/55 transition-colors hover:text-white">
                  {settings.contactEmail}
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="mt-20 flex flex-col gap-4 border-t border-white/10 pt-7 font-mono text-[12px] text-white/40 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {settings.studioName}. All rights reserved.
          </p>
          <a href={base ? "/" : "#top"} className="transition-colors hover:text-white">
            Back to top ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
