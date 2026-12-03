import { ArrowUpRight, Play } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "solid" | "outline" | "projector";

const base =
  "group/btn inline-flex h-11 items-center gap-2 rounded-full px-5 text-[15px] font-medium tracking-[-0.01em] transition-[background-color,color,border-color,opacity,transform] duration-300 ease-[var(--ease-out)] active:scale-[0.98]";

const variants: Record<Variant, string> = {
  solid: "bg-fg text-bg hover:opacity-85",
  outline: "border border-line bg-white text-fg shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:border-fg/30",
  projector: "bg-projector text-ink hover:bg-white",
};

function Icon({ kind }: { kind: "arrow" | "play" }) {
  return kind === "play" ? (
    <Play aria-hidden className="size-3.5" fill="currentColor" strokeWidth={0} />
  ) : (
    <ArrowUpRight
      aria-hidden
      strokeWidth={1.75}
      className="size-4 opacity-70 transition-transform duration-300 ease-[var(--ease-out)] group-hover/btn:-translate-y-px group-hover/btn:translate-x-px"
    />
  );
}

/** Pill link. `icon="play"` for anything that starts a video. */
export function ButtonLink({
  children,
  variant = "solid",
  icon = "arrow",
  className,
  ...rest
}: { children: ReactNode; variant?: Variant; icon?: "arrow" | "play" | "none" } & ComponentProps<"a">) {
  return (
    <a {...rest} className={cn(base, variants[variant], className)}>
      {icon === "play" && <Icon kind="play" />}
      <span>{children}</span>
      {icon === "arrow" && <Icon kind="arrow" />}
    </a>
  );
}

export function Button({
  children,
  variant = "solid",
  icon = "arrow",
  className,
  ...rest
}: { children: ReactNode; variant?: Variant; icon?: "arrow" | "play" | "none" } & ComponentProps<"button">) {
  return (
    <button type="button" {...rest} className={cn(base, variants[variant], className)}>
      {icon === "play" && <Icon kind="play" />}
      <span>{children}</span>
      {icon === "arrow" && <Icon kind="arrow" />}
    </button>
  );
}
