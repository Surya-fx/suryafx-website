"use client";

import { Play } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Media, type MediaHandle } from "@/components/ui/Media";
import { categoryMeta } from "@/lib/categories";
import type { CaseStudy } from "@/lib/types";
import { cardVideo } from "@/lib/utils";
import { useVideoModal } from "./VideoModalContext";

const EASE = [0.16, 1, 0.3, 1] as const;

/** Shared-element name used by project pages (kept for /work/<slug>). */
export const mediaTransitionName = (slug: string) => `work-media-${slug}`;

function useCanHover() {
  const [canHover, setCanHover] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setCanHover(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return canHover;
}

function WorkCard({ item, index, canHover }: { item: CaseStudy; index: number; canHover: boolean }) {
  const media = useRef<MediaHandle>(null);
  const { open } = useVideoModal();
  const type = categoryMeta(item.category)?.label;

  return (
    <motion.li
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.9, ease: EASE, delay: (index % 2) * 0.08 }}
    >
      <button
        type="button"
        onClick={(e) => open(item, e.currentTarget)}
        onMouseEnter={() => canHover && media.current?.play()}
        onMouseLeave={() => canHover && media.current?.pause()}
        onFocus={() => canHover && media.current?.play()}
        onBlur={() => canHover && media.current?.pause()}
        aria-label={`Play ${item.title}`}
        className="group block w-full text-left"
      >
        <div className="relative aspect-video overflow-hidden rounded-2xl border border-black/[0.06] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-shadow duration-500 group-hover:shadow-[0_24px_48px_-24px_rgba(0,0,0,0.25)]">
          <Media
            ref={media}
            video={cardVideo(item)}
            palette={item.palette}
            mode={canHover ? "manual" : "inview"}
            posterWidth={1200}
            className="absolute inset-0 transition-transform duration-[1.4s] ease-[var(--ease-out)] group-hover:scale-[1.02]"
          />
          <span className="absolute inset-0 grid place-items-center">
            <span className="grid size-14 place-items-center rounded-full bg-white/90 text-ink shadow-[0_6px_20px_rgba(0,0,0,0.18)] backdrop-blur-sm transition-transform duration-500 ease-[var(--ease-out)] group-hover:scale-110">
              <Play className="size-5 translate-x-[1px]" fill="currentColor" strokeWidth={0} />
            </span>
          </span>
        </div>
        <div className="mt-4 flex items-baseline justify-between gap-6">
          <h3 className="text-[17px] font-semibold tracking-[-0.02em] text-fg">{item.title}</h3>
          {type && <span className="shrink-0 text-[14px] text-fg-muted">{type}</span>}
        </div>
        {item.summary && <p className="mt-1 text-[15px] leading-[1.55] text-fg-muted">{item.summary}</p>}
      </button>
    </motion.li>
  );
}

/** "Selected works": centred heading, two cards per row, click opens the video pop-up. */
export function WorkGrid({ work }: { work: CaseStudy[] }) {
  const canHover = useCanHover();
  return (
    <section id="work" aria-labelledby="work-title" className="scroll-mt-20 pb-28 md:pb-40">
      <div className="container-site">
        <motion.div
          className="mx-auto max-w-[640px] text-center"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, ease: EASE }}
        >
          <h2 id="work-title" className="font-display text-title text-fg">
            Selected works
          </h2>
          <p className="mt-4 text-[17px] text-fg-muted">Launch videos and explainers for SaaS, AI and tech products.</p>
        </motion.div>
        <ul className="mt-14 grid gap-x-8 gap-y-14 md:mt-20 md:grid-cols-2">
          {work.map((item, i) => (
            <WorkCard key={item.id} item={item} index={i} canHover={canHover} />
          ))}
        </ul>
      </div>
    </section>
  );
}
