"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { CaseStudy } from "@/lib/types";
import { WorkModal } from "./WorkModal";

type Ctx = { open: (item: CaseStudy, trigger?: HTMLElement | null) => void; close: () => void; active: CaseStudy | null };

const VideoModalCtx = createContext<Ctx | null>(null);

export function useVideoModal() {
  const ctx = useContext(VideoModalCtx);
  if (!ctx) throw new Error("useVideoModal must be used inside <VideoModalProvider>");
  return ctx;
}

/**
 * Holds the open case study, mirrors it in the URL (?work=<slug>) so a pop-up can be shared,
 * and returns focus to whatever opened it.
 */
export function VideoModalProvider({ work, children }: { work: CaseStudy[]; children: ReactNode }) {
  const [active, setActive] = useState<CaseStudy | null>(null);
  const trigger = useRef<HTMLElement | null>(null);

  const setUrl = (slug: string | null) => {
    const url = new URL(window.location.href);
    if (slug) url.searchParams.set("work", slug);
    else url.searchParams.delete("work");
    window.history.replaceState(window.history.state, "", url);
  };

  const open = useCallback((item: CaseStudy, el?: HTMLElement | null) => {
    trigger.current = el ?? (document.activeElement as HTMLElement | null);
    setActive(item);
    if (item.slug && item.id !== "showreel") setUrl(item.slug);
  }, []);

  const close = useCallback(() => {
    setActive(null);
    setUrl(null);
    const el = trigger.current;
    // Wait for the exit animation to release focus before restoring it.
    window.setTimeout(() => el?.focus({ preventScroll: true }), 50);
  }, []);

  // Old share links (?work=<slug>) now go to the project page.
  useEffect(() => {
    const slug = new URLSearchParams(window.location.search).get("work");
    if (slug && work.some((w) => w.slug === slug)) window.location.replace(`/work/${encodeURIComponent(slug)}`);
  }, [work]);

  const value = useMemo(() => ({ open, close, active }), [open, close, active]);

  return (
    <VideoModalCtx.Provider value={value}>
      {children}
      <WorkModal item={active} onClose={close} />
    </VideoModalCtx.Provider>
  );
}
