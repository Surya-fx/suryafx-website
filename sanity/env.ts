export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "";
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
export const apiVersion = "2026-11-01";

/** True once the Sanity env vars are set. Until then the site uses placeholder content. */
export const isSanityConfigured = /^[a-z0-9-]+$/.test(projectId);
