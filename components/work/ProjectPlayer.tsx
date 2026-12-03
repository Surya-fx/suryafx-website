"use client";

import { Play } from "lucide-react";
import { useState, ViewTransition } from "react";
import { usePrefs } from "@/components/providers/Preferences";
import { Media } from "@/components/ui/Media";
import type { CaseStudy } from "@/lib/types";
import { parseVideoUrl } from "@/lib/utils";
import { mediaTransitionName } from "./WorkGrid";

/** Project hero: the looping preview (shared element from the card) until "Play film" loads the real player. */
export function ProjectPlayer({ item }: { item: CaseStudy }) {
  const embed = parseVideoUrl(item.fullVideoUrl);
  const [playing, setPlaying] = useState(false);
  const { play } = usePrefs();
  const video = { ...item.preview, poster: item.preview.poster ?? embed?.thumbnail ?? null };

  return (
    <ViewTransition name={mediaTransitionName(item.slug)} share="morph" default="none">
      <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-black">
        {playing && embed ? (
          <iframe
            src={embed.embedUrl}
            title={item.title}
            className="absolute inset-0 size-full"
            allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
            allowFullScreen
          />
        ) : (
          <>
            <Media video={video} palette={item.palette} mode="inview" priority posterWidth={2200} className="absolute inset-0" />
            {embed ? (
              <button
                type="button"
                onClick={() => {
                  play("open");
                  setPlaying(true);
                }}
                className="group absolute inset-0 grid place-items-center bg-black/10 transition-colors hover:bg-black/25"
                aria-label={`Play ${item.title}`}
              >
                <span className="flex items-center gap-3 rounded-full bg-projector py-3 pl-3 pr-6 text-[15px] font-medium text-ink shadow-[0_20px_50px_rgba(0,0,0,0.4)] transition-transform duration-300 group-hover:scale-105">
                  <span className="grid size-9 place-items-center rounded-full bg-ink text-projector">
                    <Play className="size-4 translate-x-[1px]" fill="currentColor" strokeWidth={0} />
                  </span>
                  Play film
                </span>
              </button>
            ) : (
              <span className="text-label absolute bottom-4 left-4 rounded-md bg-black/60 px-2.5 py-1.5 text-projector backdrop-blur">Full video coming soon</span>
            )}
          </>
        )}
      </div>
    </ViewTransition>
  );
}
