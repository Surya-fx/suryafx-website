"use client";

import { ChevronsLeftRight } from "lucide-react";
import { motion, useMotionValue, useMotionValueEvent, useTransform } from "motion/react";
import { useRef, useState, type CSSProperties } from "react";
import type { BeforeAfter as BeforeAfterData, PlaceholderPalette } from "@/lib/types";
import { sizedImage } from "@/lib/utils";

type Props = {
  data?: BeforeAfterData | null;
  /** Without real frames, demo the slider on the placeholder gradient (flat "log" vs graded). */
  palette?: PlaceholderPalette;
};

/**
 * Drag to compare two frames from the same moment (raw vs graded, rough vs final).
 * Keyboard: ← / → move the divider, Home/End jump to the ends.
 */
export function BeforeAfter({ data, palette = ["#3a2a12", "#f0a23b", "#120d06"] }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const pos = useMotionValue(50);
  const clip = useTransform(pos, (p) => `inset(0 ${100 - p}% 0 0)`);
  const left = useTransform(pos, (p) => `${p}%`);
  const [value, setValue] = useState(50);
  const [dragging, setDragging] = useState(false);
  useMotionValueEvent(pos, "change", (v) => setValue(Math.round(v)));

  const setFromClientX = (clientX: number) => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    pos.set(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)));
  };

  const beforeLabel = data?.beforeLabel ?? "Log footage";
  const afterLabel = data?.afterLabel ?? "Final grade";

  const layer = (which: "before" | "after") =>
    data ? (
      // eslint-disable-next-line @next/next/no-img-element -- CMS frames sized by the Sanity CDN
      <img src={sizedImage(which === "before" ? data.before : data.after, 2000)} alt="" draggable={false} className="absolute inset-0 size-full select-none object-cover" />
    ) : (
      <div
        className="placeholder-media absolute inset-0"
        style={
          {
            "--c1": palette[0],
            "--c2": palette[1],
            "--c3": palette[2],
            animation: "none",
            // "Log" look: low contrast, washed out.
            filter: which === "before" ? "saturate(0.15) contrast(0.62) brightness(1.25)" : "saturate(1.15) contrast(1.08)",
          } as CSSProperties
        }
      />
    );

  return (
    <figure className="select-none">
      <div
        ref={box}
        className="relative aspect-video touch-none overflow-hidden rounded-xl bg-card"
        onPointerDown={(e) => {
          (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
          setDragging(true);
          setFromClientX(e.clientX);
        }}
        onPointerMove={(e) => dragging && setFromClientX(e.clientX)}
        onPointerUp={() => setDragging(false)}
        onPointerCancel={() => setDragging(false)}
      >
        {layer("after")}
        <motion.div className="absolute inset-0" style={{ clipPath: clip }}>
          {layer("before")}
        </motion.div>

        <span className="text-label pointer-events-none absolute left-4 top-4 rounded-md bg-black/55 px-2 py-1 text-projector backdrop-blur-sm">{beforeLabel}</span>
        <span className="text-label pointer-events-none absolute right-4 top-4 rounded-md bg-black/55 px-2 py-1 text-projector backdrop-blur-sm">{afterLabel}</span>

        <motion.div className="absolute inset-y-0 w-px -translate-x-1/2 bg-projector" style={{ left }}>
          <div
            role="slider"
            tabIndex={0}
            aria-label={`Compare ${beforeLabel} and ${afterLabel}`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={value}
            aria-valuetext={`${value}% ${beforeLabel}`}
            onKeyDown={(e) => {
              const step = e.shiftKey ? 10 : 2;
              if (e.key === "ArrowLeft") pos.set(Math.max(0, pos.get() - step));
              else if (e.key === "ArrowRight") pos.set(Math.min(100, pos.get() + step));
              else if (e.key === "Home") pos.set(0);
              else if (e.key === "End") pos.set(100);
              else return;
              e.preventDefault();
            }}
            className="absolute left-1/2 top-1/2 grid size-11 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize place-items-center rounded-full bg-projector text-ink shadow-[0_8px_24px_rgba(0,0,0,0.35)]"
          >
            <ChevronsLeftRight className="size-5" strokeWidth={1.75} />
          </div>
        </motion.div>
      </div>
      <figcaption className="text-label mt-3 text-fg-muted">
        {data ? "Drag to compare" : "Sample — drag to compare. Upload two real frames in the editor to replace this."}
      </figcaption>
    </figure>
  );
}
