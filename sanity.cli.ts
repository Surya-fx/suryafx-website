import { defineCliConfig } from "sanity/cli";

// Lets the Sanity CLI (`npx sanity ...`) find the project. Values come from .env.local / Vercel env.
export default defineCliConfig({
  api: {
    projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
    dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
  },
});
