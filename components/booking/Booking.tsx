"use client";

import Cal, { getCalApi } from "@calcom/embed-react";
import { CalendarDays } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Reveal } from "@/components/ui/Reveal";

/** Two columns: pitch + email on the left, Cal.com calendar on the right (lazy-loaded). */
export function Booking({ calLink, email }: { calLink?: string | null; email?: string | null }) {
  const box = useRef<HTMLDivElement>(null);
  const [load, setLoad] = useState(false);

  useEffect(() => {
    if (!calLink || !box.current) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setLoad(true), { rootMargin: "600px 0px" });
    io.observe(box.current);
    return () => io.disconnect();
  }, [calLink]);

  useEffect(() => {
    if (!load) return;
    getCalApi({ namespace: "book" }).then((cal) => {
      cal("ui", {
        theme: "light",
        hideEventTypeDetails: false,
        layout: "month_view",
        cssVarsPerTheme: { light: { "cal-brand": "#0a0a0a" }, dark: { "cal-brand": "#f5f3ee" } },
      });
    });
  }, [load]);

  return (
    <section id="contact" aria-labelledby="book-title" className="scroll-mt-20 pb-28 md:pb-40">
      <div className="container-site">
        <Reveal className="mx-auto max-w-[640px] text-center">
          <h2 id="book-title" className="font-display text-title text-fg">
            Let&apos;s get your product seen.
          </h2>
          <p className="mt-4 text-[17px] text-fg-muted">
            Book a quick call. We&apos;ll cover scope, timeline and budget.
            {email && (
              <>
                {" "}Or email{" "}
                <a href={`mailto:${email}`} className="text-fg underline decoration-black/20 underline-offset-4 transition-colors hover:decoration-black">
                  {email}
                </a>
                .
              </>
            )}
          </p>
        </Reveal>

        <Reveal delay={0.1} className="mx-auto mt-12 max-w-[1000px]">
          <div ref={box} id="book" className="scroll-mt-24">
            {calLink ? (
              <div className="min-h-[640px] overflow-hidden rounded-3xl border border-black/[0.06] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
                {load ? (
                  <Cal
                    namespace="book"
                    calLink={calLink}
                    style={{ width: "100%", height: "100%", minHeight: 640, overflow: "auto" }}
                    config={{ layout: "month_view", theme: "light" }}
                  />
                ) : (
                  <div className="shimmer h-[640px] w-full" />
                )}
              </div>
            ) : (
              <div className="flex min-h-[420px] flex-col items-center justify-center gap-4 rounded-3xl border border-dashed border-line bg-white/60 p-8 text-center">
                <CalendarDays className="size-6 text-fg-muted" strokeWidth={1.5} aria-hidden />
                <p className="max-w-[40ch] text-[15px] text-fg-muted">
                  Add a Cal.com link in <strong className="font-medium text-fg">Site settings</strong> to show the booking calendar here.
                </p>
              </div>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
