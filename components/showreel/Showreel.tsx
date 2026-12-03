"use client";

import { Play, Volume2, VolumeX } from "lucide-react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef, useState } from "react";
import { Media } from "@/components/ui/Media";
import { useVideoModal } from "@/components/work/VideoModalContext";
import type { HeroContent } from "@/lib/types";

/** Showreel as a large rounded card under the hero; eases up to full size as it scrolls in. */
export function Showreel({ hero }: { hero: HeroContent }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { open } = useVideoModal();
  const [muted, setMuted] = useState(true);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 0.3"] });
  const scale = useTransform(scrollYProgress, [0, 1], [0.92, 1]);

  const hasVideo = Boolean(hero.showreel.mp4 || hero.showreel.webm);
  const canOpenFull = Boolean(hero.showreelFullUrl);

  const onPlay = () => {
    if (canOpenFull) {
      open({ id: "showreel", title: hero.showreelLabel, slug: "showreel", summary: "", preview: hero.showreel, fullVideoUrl: hero.showreelFullUrl, whatWeMade: [], stills: [] });
      return;
    }
    const v = ref.current?.querySelector("video");
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
    if (!v.muted) {
      v.currentTime = 0;
      v.play().catch(() => {});
    }
  };

  return (
    <section id="reel" aria-label={hero.showreelLabel} className="pb-28 md:pb-40">
      <div className="container-site">
        <motion.div
          ref={ref}
          style={reduce ? undefined : { scale }}
          className="relative mx-auto aspect-video w-full max-w-[1100px] overflow-hidden rounded-[20px] bg-ink shadow-[0_40px_80px_-40px_rgba(0,0,0,0.35)] md:rounded-[28px]"
        >
          <Media video={hero.showreel} mode="inview" priority posterWidth={2200} palette={["#1d1f26", "#3a3f4d", "#0a0a0a"]} className="absolute inset-0" />
          <p className="absolute left-5 top-4 text-[14px] font-medium text-white md:left-7 md:top-6 md:text-[15px]">{hero.showreelLabel}</p>
          {hasVideo || canOpenFull ? (
            <button
              type="button"
              onClick={onPlay}
              aria-label={canOpenFull ? "Play the full showreel" : muted ? "Play with sound" : "Mute"}
              className="absolute bottom-4 right-4 inline-flex h-10 items-center gap-2 rounded-full bg-white/90 px-4 text-[14px] font-medium text-ink backdrop-blur transition-transform hover:scale-[1.03] md:bottom-6 md:right-6"
            >
              {canOpenFull ? <Play className="size-3.5" fill="currentColor" strokeWidth={0} /> : muted ? <Volume2 className="size-4" /> : <VolumeX className="size-4" />}
              {canOpenFull ? "Watch full reel" : muted ? "Sound on" : "Sound off"}
            </button>
          ) : (
            <span className="absolute bottom-4 left-5 text-[13px] text-white/50 md:bottom-6 md:left-7">Video coming soon</span>
          )}
        </motion.div>
      </div>
    </section>
  );
}
