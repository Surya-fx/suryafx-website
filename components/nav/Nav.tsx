"use client";

import { ArrowUpRight } from "lucide-react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { SOCIAL_LABEL, SocialIcon } from "@/components/ui/SocialIcon";
import type { SiteSettings } from "@/lib/types";

const LINKS = [
  { href: "#work", label: "Works" },
  { href: "#process", label: "Process" },
  { href: "#faq", label: "FAQ" },
  { href: "#contact", label: "Contact" },
];


/** Top bar: wordmark + REC + scroll timecode · links · booking button. Full-screen menu on mobile. */
export function Nav({ settings, base = "" }: { settings: SiteSettings; base?: string }) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { scrollY } = useScroll();

  // Hide while scrolling down, slide back on the way up.
  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 24);
    if (y < 120) setHidden(false);
    else if (y > prev + 4) setHidden(true);
    else if (y < prev - 4) setHidden(false);
  });

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
      if (e.key === "Tab" && panel.current) {
        const items = panel.current.querySelectorAll<HTMLElement>("a, button");
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          button.current?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          button.current?.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  return (
    <>
    <motion.header
      className="fixed inset-x-0 top-0 z-50"
      animate={{ y: hidden && !open ? "-100%" : "0%" }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
    >
      <div
        aria-hidden
        className={`absolute inset-0 border-b bg-bg/75 backdrop-blur-xl transition-opacity duration-500 ${scrolled && !open ? "border-line opacity-100" : "border-transparent opacity-0"}`}
      />
      <div className="container-site relative flex h-16 items-center justify-between gap-6">
        <a href={base ? "/" : "#top"} className="relative z-[2] text-fg" aria-label={`${settings.studioName}, back to top`}>
          <span className="font-display text-[22px] leading-none">{settings.studioName}</span>
        </a>

        <nav aria-label="Main" className="absolute left-1/2 hidden -translate-x-1/2 md:block">
          <ul className="flex items-center gap-8">
            {LINKS.map((l) => (
              <li key={l.href}>
                <a href={base + l.href} className="text-[14px] text-fg-muted transition-colors duration-300 hover:text-fg">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="relative z-[2] flex items-center gap-2">
          <span className="hidden md:block">
            <ButtonLink href={base + "#book"} icon="none" className="ml-2 h-9 px-3.5 text-[14px]">
              Book a call
            </ButtonLink>
          </span>
          <button
            ref={button}
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="relative grid size-10 place-items-center rounded-lg md:hidden"
          >
            <motion.span className="absolute h-[1.5px] w-4 bg-fg" animate={open ? { rotate: 45, y: 0 } : { rotate: 0, y: -3 }} />
            <motion.span className="absolute h-[1.5px] w-4 bg-fg" animate={open ? { rotate: -45, y: 0 } : { rotate: 0, y: 3 }} />
          </button>
        </div>
      </div>

    </motion.header>
      <AnimatePresence>
        {open && (
          <motion.div
            ref={panel}
            id="mobile-menu"
            className="fixed inset-0 z-40 flex flex-col justify-between bg-bg px-[var(--gutter)] pb-10 pt-28 md:hidden"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            <nav aria-label="Mobile">
              <ul className="flex flex-col">
                {[...LINKS, { href: "#book", label: "Book a call" }].map((l, i) => (
                  <li key={l.href} className="overflow-hidden border-b border-line">
                    <motion.a
                      href={base + l.href}
                      onClick={() => setOpen(false)}
                      className="font-display flex items-baseline justify-between py-4 text-[44px] text-fg"
                      initial={{ y: "100%" }}
                      animate={{ y: 0 }}
                      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.15 + i * 0.05 }}
                    >
                      {l.label}
                      <ArrowUpRight aria-hidden className="size-6 text-fg-muted" strokeWidth={1.5} />
                    </motion.a>
                  </li>
                ))}
              </ul>
            </nav>
            {settings.socials.length > 0 && (
              <div className="flex gap-2">
                {settings.socials.map((s) => (
                  <a
                    key={s.platform + s.url}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={SOCIAL_LABEL[s.platform]}
                    className="grid size-10 place-items-center text-fg-muted hover:text-fg"
                  >
                    <SocialIcon platform={s.platform} />
                  </a>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
