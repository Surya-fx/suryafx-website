"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef, useState, type CSSProperties } from "react";
import type { PlaceholderPalette, VideoAsset } from "@/lib/types";
import { cn, sizedImage } from "@/lib/utils";

export type MediaHandle = { play: () => void; pause: (reset?: boolean) => void };

type Props = {
  video: VideoAsset;
  palette?: PlaceholderPalette;
  label?: string;
  className?: string;
  /** "inview": play while visible (showreel, touch devices). "manual": parent calls play/pause (hover). */
  mode?: "inview" | "manual";
  posterWidth?: number;
  priority?: boolean;
};

/**
 * A silent looping video with an instant poster. Loads nothing until it is near the viewport,
 * pauses when off-screen. Falls back to an animated gradient until a real video is uploaded.
 */
export const Media = forwardRef<MediaHandle, Props>(function Media(
  { video, palette = ["#d9d4ff", "#ffd9c7", "#f3f1ee"], label, className, mode = "inview", posterWidth = 1200, priority },
  ref,
) {
  const wrap = useRef<HTMLDivElement>(null);
  const vid = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);
  const [active, setActive] = useState(false);
  const wantPlay = useRef(false);
  const hasVideo = Boolean(video.mp4 || video.webm);
  const poster = sizedImage(video.poster, posterWidth);

  // Load sources only when within ~1 viewport.
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "100% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Sources are added after mount, so the element must reload to see them.
  useEffect(() => {
    const v = vid.current;
    if (!near || !v) return;
    v.load();
    if (wantPlay.current) v.play().catch(() => {});
  }, [near]);

  // In-view autoplay: play at ≥60% visible, pause otherwise.
  useEffect(() => {
    if (mode !== "inview") return;
    const el = wrap.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(
      ([e]) => {
        const visible = e.intersectionRatio >= 0.6;
        setActive(visible);
        wantPlay.current = visible && !reduce;
        const v = vid.current;
        if (!v || reduce) return;
        if (visible) v.play().catch(() => {});
        else v.pause();
      },
      { threshold: [0, 0.6, 1] },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [mode, near]);

  useImperativeHandle(ref, () => ({
    play: () => {
      wantPlay.current = true;
      setNear(true);
      setActive(true);
      vid.current?.play().catch(() => {});
    },
    pause: (reset = true) => {
      wantPlay.current = false;
      setActive(false);
      const v = vid.current;
      if (!v) return;
      v.pause();
      if (reset) v.currentTime = 0;
    },
  }));

  return (
    <div ref={wrap} className={cn("overflow-hidden bg-black/5", className ?? "relative")}>
      {hasVideo ? (
        <video
          ref={vid}
          className="absolute inset-0 size-full object-cover"
          poster={poster}
          muted
          loop
          playsInline
          preload={priority ? "metadata" : "none"}
          aria-hidden
          tabIndex={-1}
        >
          {near && video.webm && <source src={video.webm} type="video/webm" />}
          {near && video.mp4 && <source src={video.mp4} type="video/mp4" />}
        </video>
      ) : poster ? (
        // eslint-disable-next-line @next/next/no-img-element -- CMS poster, already sized by the Sanity CDN
        <img src={poster} alt="" className="absolute inset-0 size-full object-cover" loading={priority ? "eager" : "lazy"} />
      ) : (
        <div
          className="placeholder-media absolute inset-0"
          data-active={active}
          style={{ "--c1": palette[0], "--c2": palette[1], "--c3": palette[2] } as CSSProperties}
        >
          {label && (
            <span className="absolute inset-x-0 bottom-3 text-center text-[11px] font-medium uppercase tracking-[0.18em] text-black/35 mix-blend-multiply">
              {label}
            </span>
          )}
        </div>
      )}
    </div>
  );
});
