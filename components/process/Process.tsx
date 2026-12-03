"use client";

import { motion, useMotionValueEvent, useScroll, useSpring, useTransform } from "motion/react";
import { useRef, useState } from "react";
import type { ProcessContent } from "@/lib/types";

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * "How we make it": a line with one dot per step that fills as you scroll, with a small
 * ▼ marker riding the line (horizontal on wide screens, vertical on phones and tablets).
 */
export function Process({ process }: { process: ProcessContent }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.75", "end 0.55"] });
  const fill = useSpring(scrollYProgress, { stiffness: 110, damping: 28, mass: 0.4 });
  const marker = useTransform(fill, (v) => `${Math.min(100, Math.max(0, v * 100))}%`);
  const steps = process.steps;
  const [reached, setReached] = useState(0);
  useMotionValueEvent(fill, "change", (v) => {
    const n = steps.length > 1 ? Math.floor(v * (steps.length - 1) + 0.02) + 1 : 1;
    setReached((cur) => (cur === n ? cur : n));
  });
  if (steps.length === 0) return null;

  const dot = (i: number) => (
    <span
      aria-hidden
      className={`block size-3 rounded-full border-2 transition-colors duration-500 ${i < reached ? "border-ink bg-ink" : "border-black/15 bg-paper"}`}
    />
  );

  return (
    <section ref={ref} id="process" aria-labelledby="process-title" className="scroll-mt-20 pb-28 md:pb-40">
      <div className="container-site">
        <motion.div
          className="mx-auto max-w-[640px] text-center"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, ease: EASE }}
        >
          <h2 id="process-title" className="font-display text-title text-fg">
            {process.title}
          </h2>
          <p className="mt-4 text-[17px] text-fg-muted">
            {steps.length} steps from the first call to your final video.
          </p>
        </motion.div>

        {/* Wide screens: horizontal timeline */}
        <div className="relative mt-20 hidden xl:block">
          <div className="absolute left-[6px] right-[6px] top-[5px] h-[2px] bg-black/10" aria-hidden>
            <motion.div className="h-full origin-left bg-ink" style={{ scaleX: fill }} />
            <motion.span className="absolute -top-[14px] -translate-x-1/2 text-[10px] text-ink" style={{ left: marker }}>
              ▼
            </motion.span>
          </div>
          <ol className="relative grid gap-6" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>
            {steps.map((s, i) => (
              <li key={s.title}>
                {dot(i)}
                <p className="mt-7 font-mono text-[12px] tracking-[0.04em] text-fg-muted">{s.duration || `Step ${String(i + 1).padStart(2, "0")}`}</p>
                <h3 className="mt-2 text-[17px] font-semibold tracking-[-0.02em] text-fg">
                  {String(i + 1).padStart(2, "0")}. {s.title}
                </h3>
                <p className="mt-2 text-[14.5px] leading-[1.6] text-fg-muted">{s.description}</p>
              </li>
            ))}
          </ol>
        </div>

        {/* Phones and tablets: vertical timeline */}
        <div className="relative mx-auto mt-14 max-w-[560px] xl:hidden">
          <div className="absolute bottom-2 left-[5px] top-2 w-[2px] bg-black/10" aria-hidden>
            <motion.div className="w-full origin-top bg-ink" style={{ scaleY: fill, height: "100%" }} />
          </div>
          <ol className="relative flex flex-col gap-10">
            {steps.map((s, i) => (
              <li key={s.title} className="grid grid-cols-[12px_1fr] gap-6">
                <span className="pt-1.5">{dot(i)}</span>
                <div>
                  <p className="font-mono text-[12px] tracking-[0.04em] text-fg-muted">{s.duration || `Step ${String(i + 1).padStart(2, "0")}`}</p>
                  <h3 className="mt-1 text-[18px] font-semibold tracking-[-0.02em] text-fg">
                    {String(i + 1).padStart(2, "0")}. {s.title}
                  </h3>
                  <p className="mt-2 text-[15px] leading-[1.6] text-fg-muted">{s.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
