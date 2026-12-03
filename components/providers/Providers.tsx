"use client";

import { ReactLenis } from "lenis/react";
import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";
import { PreferencesProvider } from "./Preferences";

/** Smooth scroll (Lenis) + global motion settings. Both honour prefers-reduced-motion. */
export function Providers({ children }: { children: ReactNode }) {
  return (
    <ReactLenis
      root
      options={{
        lerp: 0.085,
        autoRaf: true,
        anchors: true,
        respectReducedMotion: true,
        allowNestedScroll: true,
      }}
    >
      <MotionConfig reducedMotion="user" transition={{ type: "spring", stiffness: 300, damping: 30 }}>
        <PreferencesProvider>{children}</PreferencesProvider>
      </MotionConfig>
    </ReactLenis>
  );
}
