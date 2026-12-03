"use client";

import { motion } from "motion/react";
import Image from "next/image";
import type { Testimonial } from "@/lib/types";
import { sizedImage } from "@/lib/utils";

const EASE = [0.16, 1, 0.3, 1] as const;

function Card({ t }: { t: Testimonial }) {
  const src = t.photo?.startsWith("/") ? t.photo : sizedImage(t.photo, 900);
  return (
    <motion.figure
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.9, ease: EASE }}
      className="grid items-center gap-8 rounded-3xl border border-black/[0.06] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)] md:grid-cols-[minmax(0,360px)_1fr] md:gap-14 md:p-5"
    >
      {src && (
        <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-black/5">
          <Image src={src} alt={`${t.name}${t.company ? `, ${t.company}` : ""}`} fill sizes="(min-width: 768px) 360px, 90vw" className="object-cover" />
        </div>
      )}
      <div className="px-2 pb-4 md:px-0 md:pb-0 md:pr-10">
        <blockquote className="font-display text-[clamp(1.75rem,3.4vw,2.75rem)] leading-[1.15] text-fg">“{t.quote}”</blockquote>
        <figcaption className="mt-8">
          <p className="text-[16px] font-semibold text-fg">{t.name}</p>
          <p className="mt-1 text-[15px] text-fg-muted">{[t.role && t.company ? `${t.role}, ${t.company}` : t.role || t.company, t.location].filter(Boolean).join(" · ")}</p>
        </figcaption>
      </div>
    </motion.figure>
  );
}

/** Client feedback: photo + their words. Hidden when there is none. */
export function Testimonials({ items }: { items: Testimonial[] }) {
  if (items.length === 0) return null;
  return (
    <section id="feedback" aria-labelledby="words-title" className="scroll-mt-20 pb-28 md:pb-40">
      <div className="container-site">
        <h2 id="words-title" className="font-display text-title text-center text-fg">
          What clients say
        </h2>
        <div className="mx-auto mt-14 flex max-w-[1040px] flex-col gap-8 md:mt-20">
          {items.map((t) => (
            <Card key={t.id} t={t} />
          ))}
        </div>
      </div>
    </section>
  );
}
