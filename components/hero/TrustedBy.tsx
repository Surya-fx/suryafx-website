import type { ClientLogo } from "@/lib/types";
import { sizedImage } from "@/lib/utils";

function Item({ logo, hidden }: { logo: ClientLogo; hidden?: boolean }) {
  return (
    <li className="flex h-10 shrink-0 items-center gap-2.5 text-black/45" aria-hidden={hidden || undefined}>
      {logo.logo ? (
        // eslint-disable-next-line @next/next/no-img-element -- small CMS logos (often SVG)
        <img src={sizedImage(logo.logo, 240)} alt={hidden ? "" : logo.name} className="h-8 w-auto object-contain opacity-55 grayscale transition-opacity duration-300 hover:opacity-90" loading="lazy" />
      ) : (
        <>
          {/* Wordmark until the real logo is uploaded */}
          <span aria-hidden className="grid size-7 place-items-center rounded-md bg-black/[0.07] text-[13px] font-semibold text-black/55">
            {logo.name.charAt(0)}
          </span>
          <span className="text-[19px] font-semibold tracking-[-0.03em]">{logo.name}</span>
        </>
      )}
    </li>
  );
}

/** "Trusted by" — client names/logos sliding slowly, fading out at both edges. */
export function TrustedBy({ logos }: { logos: ClientLogo[] }) {
  if (logos.length === 0) return null;
  // Repeat the set so the strip is always wider than the screen, then loop at -50%.
  const set = Array.from({ length: Math.max(2, Math.ceil(8 / logos.length)) }, () => logos).flat();
  return (
    <div className="flex flex-col items-center">
      <p className="text-[13px] text-fg-muted">Trusted by</p>
      <div className="marquee relative mt-6 w-full max-w-[880px] overflow-hidden">
        <ul className="marquee-track flex w-max gap-14 pr-14">
          {set.map((l, i) => (
            <Item key={`a${i}`} logo={l} hidden={i >= logos.length} />
          ))}
          {set.map((l, i) => (
            <Item key={`b${i}`} logo={l} hidden />
          ))}
        </ul>
      </div>
    </div>
  );
}
