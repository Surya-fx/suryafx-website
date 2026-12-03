"use client";

import { AnimatePresence, motion } from "motion/react";
import { PortableText, type PortableTextBlock } from "next-sanity";
import { useId, useState } from "react";
import { Reveal } from "@/components/ui/Reveal";
import type { FaqItem } from "@/lib/types";
import { splitBold } from "@/lib/utils";

function Answer({ answer }: { answer: FaqItem["answer"] }) {
  if (answer.length > 0 && typeof answer[0] === "string") {
    return (
      <>
        {(answer as string[]).map((para, i) => (
          <p key={i}>
            {splitBold(para).map((part, j) =>
              part.bold ? (
                <strong key={j} className="font-medium text-fg">
                  {part.text}
                </strong>
              ) : (
                <span key={j}>{part.text}</span>
              ),
            )}
          </p>
        ))}
      </>
    );
  }
  return (
    <PortableText
      value={answer as PortableTextBlock[]}
      components={{ marks: { strong: ({ children }) => <strong className="font-medium text-fg">{children}</strong> } }}
    />
  );
}

function Row({ item, open, onToggle }: { item: FaqItem; open: boolean; onToggle: () => void }) {
  const id = useId();
  return (
    <li className="border-b border-line">
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={`${id}-panel`}
          id={`${id}-q`}
          onClick={onToggle}
          className="group flex w-full items-center justify-between gap-6 py-6 text-left"
        >
          <span className="text-[17px] font-medium tracking-[-0.015em] text-fg md:text-[18px]">{item.question}</span>
          <span className="relative grid size-6 shrink-0 place-items-center text-fg transition-opacity duration-300 group-hover:opacity-60">
            <span className="absolute h-px w-3.5 bg-current" />
            <motion.span className="absolute h-px w-3.5 bg-current" animate={{ rotate: open ? 0 : 90 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }} />
          </span>
        </button>
      </h3>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={`${id}-panel`}
            role="region"
            aria-labelledby={`${id}-q`}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1, transition: { height: { duration: 0.45, ease: [0.22, 1, 0.36, 1] }, opacity: { delay: 0.1, duration: 0.3 } } }}
            exit={{ height: 0, opacity: 0, transition: { height: { duration: 0.35, ease: [0.22, 1, 0.36, 1] }, opacity: { duration: 0.15 } } }}
            className="overflow-hidden"
          >
            <div className="max-w-[60ch] space-y-3 pb-7 pr-12 text-[16px] leading-[1.65] text-fg-muted">
              <Answer answer={item.answer} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}

/** Centred FAQ: small label, heading, narrow accordion. One answer open at a time. */
export function Faq({ faqs }: { faqs: FaqItem[] }) {
  const [openId, setOpenId] = useState<string | null>(null);
  return (
    <section id="faq" aria-labelledby="faq-title" className="scroll-mt-20 pb-28 md:pb-40">
      <div className="container-site">
        <Reveal className="text-center">
          <p className="flex items-center justify-center gap-2 text-[13px] font-medium uppercase tracking-[0.12em] text-fg-muted">
            <span aria-hidden className="size-1.5 rounded-full bg-ink" />
            FAQ
          </p>
          <h2 id="faq-title" className="font-display text-title mt-4 text-fg">
            Questions, answered.
          </h2>
        </Reveal>
        <Reveal delay={0.1}>
          <ul className="mx-auto mt-14 max-w-[880px] border-t border-line">
            {faqs.map((f) => (
              <Row key={f.id} item={f} open={openId === f.id} onToggle={() => setOpenId((cur) => (cur === f.id ? null : f.id))} />
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
