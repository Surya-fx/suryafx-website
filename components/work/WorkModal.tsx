"use client";

import { useLenis } from "lenis/react";
import { X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Media } from "@/components/ui/Media";
import type { CaseStudy } from "@/lib/types";
import { categoryMeta } from "@/lib/categories";
import { parseVideoUrl } from "@/lib/utils";

function useIsMobile() {
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767.98px)");
    const update = () => setMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return mobile;
}

/** Case-study pop-up: player on top, details (brief / what I did / outcome) below. */
export function WorkModal({ item, onClose }: { item: CaseStudy | null; onClose: () => void }) {
  const lenis = useLenis();
  const mobile = useIsMobile();
  const panel = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);

  // Lock page scroll (Lenis + native) while open; Esc closes; focus stays inside.
  useEffect(() => {
    if (!item) return;
    lenis?.stop();
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const t = window.setTimeout(() => closeBtn.current?.focus({ preventScroll: true }), 60);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && panel.current) {
        const f = panel.current.querySelectorAll<HTMLElement>('button, a[href], iframe, [tabindex]:not([tabindex="-1"])');
        if (f.length === 0) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = prevOverflow;
      lenis?.start();
    };
  }, [item, lenis, onClose]);

  const embed = parseVideoUrl(item?.fullVideoUrl);
  // Play order: uploaded main video → YouTube/Vimeo link → uploaded preview loop.
  const hasMedia = (v?: { mp4?: string | null; webm?: string | null } | null) => Boolean(v && (v.mp4 || v.webm));
  const film = hasMedia(item?.film) ? item!.film! : !embed && hasMedia(item?.preview) ? item!.preview : null;
  const meta = categoryMeta(item?.category);
  const hasDetails = Boolean(item && (item.brief || item.whatWeMade.length > 0 || item.outcome));

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          key="work-modal"
          className="fixed inset-0 z-[100] flex items-end justify-center md:items-center md:p-6"
          initial={{ opacity: 1 }}
          exit={{ opacity: 1 }}
        >
          <motion.div
            aria-hidden
            onClick={onClose}
            className="absolute inset-0 bg-black/75 backdrop-blur-[8px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          />
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-labelledby="work-modal-title"
            data-lenis-prevent
            initial={mobile ? { y: "100%" } : { opacity: 0, scale: 0.96, y: 12 }}
            animate={mobile ? { y: 0 } : { opacity: 1, scale: 1, y: 0 }}
            exit={mobile ? { y: "100%" } : { opacity: 0, scale: 0.97, y: 8 }}
            transition={{ type: "spring", stiffness: 300, damping: 32 }}
            className="relative max-h-[92svh] w-full overflow-y-auto overscroll-contain rounded-t-2xl bg-[#141416] text-projector shadow-[0_40px_120px_rgba(0,0,0,0.6)] ring-1 ring-white/10 md:max-h-[90svh] md:max-w-[1080px] md:rounded-2xl"
          >
            <button
              ref={closeBtn}
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="absolute right-3 top-3 z-10 grid size-10 place-items-center rounded-full bg-black/60 text-projector ring-1 ring-white/15 backdrop-blur transition-transform duration-200 hover:scale-105 active:scale-95"
            >
              <X className="size-[18px]" strokeWidth={1.75} />
            </button>

            <div className="relative aspect-video w-full overflow-hidden bg-black">
              {film ? (
                // Uploaded video: real player with controls, plays with sound.
                <video key={film.mp4 ?? film.webm ?? ""} className="absolute inset-0 size-full bg-black object-contain" controls autoPlay playsInline preload="auto" poster={film.poster ?? undefined}>
                  {film.webm && <source src={film.webm} type="video/webm" />}
                  {film.mp4 && <source src={film.mp4} type="video/mp4" />}
                </video>
              ) : embed ? (
                <iframe
                  src={embed.embedUrl}
                  title={item.title}
                  className="absolute inset-0 size-full"
                  allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
                  allowFullScreen
                />
              ) : (
                <>
                  <Media video={item.preview} palette={item.palette} mode="inview" priority className="absolute inset-0" posterWidth={1600} />
                  <span className="text-label absolute bottom-4 left-4 rounded-md bg-black/60 px-2.5 py-1.5 text-projector backdrop-blur">Video coming soon</span>
                </>
              )}
            </div>

            <div className="px-6 pb-8 pt-6 md:px-10 md:pb-12 md:pt-8">
              <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
                <h2 id="work-modal-title" className="font-display text-[clamp(1.75rem,3.4vw,2.5rem)] text-projector">
                  {item.title}
                </h2>
                <p className="text-label flex flex-wrap gap-x-4 text-projector/55">
                  {meta && (
                    <span className="inline-flex items-center gap-1.5">
                      {meta.label}
                    </span>
                  )}
                  {item.client && <span>{item.client}</span>}
                  {item.year && <span>{item.year}</span>}
                  {item.duration && <span className="tabular-nums">{item.duration}</span>}
                </p>
              </div>
              {item.summary && <p className="mt-4 max-w-[62ch] text-[16px] leading-[1.6] text-projector/70">{item.summary}</p>}
              {hasDetails && (
                <div className="mt-8 grid gap-7 border-t border-white/10 pt-8 md:grid-cols-[1.3fr_1fr_1.3fr] md:gap-10">
                  {item.brief && (
                    <div>
                      <h3 className="text-label text-projector/50">The brief</h3>
                      <p className="mt-3 text-[15px] leading-[1.65] text-projector/80">{item.brief}</p>
                    </div>
                  )}
                  {item.whatWeMade.length > 0 && (
                    <div>
                      <h3 className="text-label text-projector/50">What I did</h3>
                      <ul className="mt-3 space-y-1 text-[15px] leading-[1.65] text-projector/80">
                        {item.whatWeMade.map((w) => (
                          <li key={w} className="flex items-center gap-2">
                            <span aria-hidden className="h-px w-2.5 bg-projector/40" />
                            {w}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {item.outcome && (
                    <div>
                      <h3 className="text-label text-projector/50">The outcome</h3>
                      <p className="mt-3 text-[15px] leading-[1.65] text-projector/80">{item.outcome}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
