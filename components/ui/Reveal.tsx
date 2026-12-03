"use client";

import { motion, type HTMLMotionProps } from "motion/react";

const EASE = [0.16, 1, 0.3, 1] as const;

type Props = HTMLMotionProps<"div"> & {
  delay?: number;
  /** "hero" = first-load entrance (animates immediately). Default = reveal on scroll. */
  variant?: "scroll" | "hero";
};

/** Fades content up once as it enters the viewport. */
export function Reveal({ delay = 0, variant = "scroll", children, ...rest }: Props) {
  const hero = variant === "hero";
  const transition = { duration: hero ? 1 : 0.9, ease: EASE, delay };
  const from = { opacity: 0, y: hero ? 24 : 16 };
  const to = { opacity: 1, y: 0 };
  return hero ? (
    <motion.div initial={from} animate={to} transition={transition} {...rest}>
      {children}
    </motion.div>
  ) : (
    <motion.div initial={from} whileInView={to} viewport={{ once: true, amount: 0.25 }} transition={transition} {...rest}>
      {children}
    </motion.div>
  );
}
