import { isSanityConfigured } from "@/sanity/env";
import { Studio } from "./Studio";

export { metadata, viewport } from "next-sanity/studio";

/** Embedded Sanity Studio at /studio — where Surya edits the site. */
export default function StudioPage() {
  if (!isSanityConfigured) {
    return (
      <main style={{ fontFamily: "system-ui, sans-serif", maxWidth: 560, margin: "15vh auto", padding: 24, lineHeight: 1.6 }}>
        <h1 style={{ fontSize: 24, marginBottom: 8 }}>The editor isn&apos;t connected yet</h1>
        <p style={{ color: "#555" }}>
          Set <code>NEXT_PUBLIC_SANITY_PROJECT_ID</code> and <code>NEXT_PUBLIC_SANITY_DATASET</code> in the Vercel project settings, then
          redeploy.
        </p>
      </main>
    );
  }
  return <Studio />;
}
