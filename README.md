# Suryafx — Portfolio website

Portfolio site for Surya, a launch-video and motion designer. One page (works, process, feedback, FAQ, booking) plus a page per project. All text, logos and videos are edited in the embedded Sanity Studio at `/studio`.

## Stack

Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 · Motion · Lenis · Sanity · Cal.com embed · Vercel.

## Run locally

```bash
npm install
cp .env.example .env.local   # fill in the Sanity values
npm run dev                  # http://localhost:3000 — editor at /studio
```

| Script | |
|---|---|
| `npm run dev` | development server |
| `npm run build` / `npm start` | production build / serve it |
| `npm run lint` | ESLint |
| `npm run typecheck` | route types + TypeScript |

## Environment variables

| Name | Purpose |
|---|---|
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | Sanity project ID |
| `NEXT_PUBLIC_SANITY_DATASET` | Sanity dataset (`production`) |
| `SANITY_REVALIDATE_SECRET` | Shared secret for the Sanity webhook → `/api/revalidate` |
| `NEXT_PUBLIC_SITE_URL` | Public URL (canonical links, sitemap, share image) |
| `YOUTUBE_API_KEY` | Optional: live YouTube view counts |
| `NEXT_PUBLIC_ENABLE_ANALYTICS` | Optional: `1` to load Vercel Analytics |

Without the Sanity values the site renders its built-in content from `content/placeholder.ts`.

## How content updates

```
Edit in /studio → Publish → Sanity webhook → /api/revalidate → site refreshes within seconds
```

Content is fetched in one GROQ query (`sanity/lib/queries.ts`) inside a cached function (`lib/content.ts`) tagged `sanity`; the webhook revalidates that tag.

## Project layout

```
app/(site)/          site layout + home page + /work/[slug]
app/studio/          embedded Sanity Studio
app/api/revalidate   webhook endpoint
app/og               generated share image
components/          sections (hero, works, process, feedback, faq, booking, footer) and UI
sanity/              schemas, Studio structure, client, queries
content/             built-in fallback content
```

## Deploying

Pushes to `main` deploy automatically on Vercel. CI runs lint, typecheck and build on every pull request.
