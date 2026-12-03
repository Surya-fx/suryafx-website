"use client";

import { motion } from "motion/react";
import { ButtonLink } from "@/components/ui/Button";
import type { HeroContent } from "@/lib/types";
import { TrustedBy } from "./TrustedBy";

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * Headline text: "\n" starts a new line, *word* is shown in light grey (the highlight).
 * Each word rises in, line by line.
 */
function Headline({ text }: { text: string }) {
  const lines = text.split("\n");
  let i = 0;
  return (
    <>
      <span className="sr-only">{text.replace(/\*/g, "").replace(/\n/g, " ")}</span>
      <span aria-hidden>
        {lines.map((line, li) => (
          <span key={li} className="block">
            {line
              .split(/(\*[^*]+\*)/g)
              .filter(Boolean)
              .flatMap((part) => {
                const grey = part.startsWith("*") && part.endsWith("*");
                return part
                  .replace(/\*/g, "")
                  .split(/\s+/)
                  .filter(Boolean)
                  .map((w) => ({ w, grey }));
              })
              .map(({ w, grey }, wi, arr) => {
                const n = i++;
                return (
                  <span key={wi} className="inline-block overflow-hidden pb-[0.1em] align-bottom">
                    <motion.span
                      className={`inline-block ${grey ? "text-[#c4c4c4]" : ""}`}
                      initial={{ y: "100%", opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ duration: 1, ease: EASE, delay: 0.1 + n * 0.05 }}
                    >
                      {w}
                    </motion.span>
                    {wi < arr.length - 1 && <span>&nbsp;</span>}
                  </span>
                );
              })}
          </span>
        ))}
      </span>
    </>
  );
}

const fade = (delay: number) => ({
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.9, ease: EASE, delay },
});

/** Centered opening: headline, one line of copy, two buttons, then "Trusted by". */
export function Hero({ hero }: { hero: HeroContent }) {
  return (
    <section id="top" aria-labelledby="hero-title" className="relative overflow-hidden pb-28 pt-36 md:pb-36 md:pt-48">
      {/* Soft light + faint guide lines */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_0%,#ffffff_0%,transparent_100%)]" />
        <div className="container-site relative h-full">
          <div className="absolute inset-y-0 left-[var(--gutter)] w-px bg-black/[0.04]" />
          <div className="absolute inset-y-0 right-[var(--gutter)] w-px bg-black/[0.04]" />
        </div>
      </div>

      <div className="container-site flex flex-col items-center text-center">
        <h1 id="hero-title" className="font-display text-hero text-fg">
          <Headline text={hero.headline} />
        </h1>
        <motion.p className="mt-7 max-w-[34em] text-[17px] leading-[1.6] text-fg-muted md:text-[18px]" {...fade(0.45)}>
          {hero.subheadline}
        </motion.p>
        <motion.div className="mt-9 flex flex-wrap justify-center gap-3" {...fade(0.55)}>
          <ButtonLink href="#work" variant="outline" icon="none">
            See work
          </ButtonLink>
          <ButtonLink href="#contact" icon="none">
            {hero.ctaLabel}
          </ButtonLink>
        </motion.div>
      </div>

      <motion.div className="mt-20 md:mt-24" {...fade(0.7)}>
        <TrustedBy logos={hero.clientLogos} />
      </motion.div>
    </section>
  );
}
