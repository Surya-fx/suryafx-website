import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { FooterCta } from "@/components/cta/FooterCta";
import { Nav } from "@/components/nav/Nav";
import { Media } from "@/components/ui/Media";
import { Reveal } from "@/components/ui/Reveal";
import { BeforeAfter } from "@/components/work/BeforeAfter";
import { ProjectPlayer } from "@/components/work/ProjectPlayer";
import { categoryMeta } from "@/lib/categories";
import { getSiteContent } from "@/lib/content";
import { sizedImage } from "@/lib/utils";
import { formatViews, getWorkViews } from "@/lib/youtube";

export async function generateStaticParams() {
  const { work } = await getSiteContent();
  return work.map((w) => ({ slug: w.slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const { work, settings } = await getSiteContent();
  const item = work.find((w) => w.slug === slug);
  if (!item) return {};
  const title = `${item.title} — ${settings.studioName}`;
  const image = item.preview.poster ? `${item.preview.poster}?w=1200&h=630&fit=crop&auto=format` : "/og";
  return {
    title,
    description: item.summary,
    alternates: { canonical: `/work/${item.slug}` },
    openGraph: { title, description: item.summary, url: `/work/${item.slug}`, images: [{ url: image, width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image", title, description: item.summary, images: [image] },
  };
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-6 border-b border-line py-3">
      <dt className="text-label text-fg-muted">{label}</dt>
      <dd className="text-right text-[15px] text-fg">{children}</dd>
    </div>
  );
}

async function Project({ params }: { params: PageProps<"/work/[slug]">["params"] }) {
  const { slug } = await params;
  const content = await getSiteContent();
  const index = content.work.findIndex((w) => w.slug === slug);
  if (index === -1) notFound();
  const item = content.work[index];
  const next = content.work[(index + 1) % content.work.length];
  const views = formatViews((await getWorkViews([item]))[item.id]);
  const meta = categoryMeta(item.category);
  const showCompare = Boolean(item.beforeAfter) || !content.fromCms;

  return (
    <>
      {/* Direct visits start in the theatre; client navigation dims via ThemeController. */}
      <script dangerouslySetInnerHTML={{ __html: "document.documentElement.dataset.theme='dark'" }} />
      <Nav settings={content.settings} base="/" />
      <main id="main" data-theme-section="dark" className="pb-24 pt-28 md:pt-36">
        <div className="container-site">
          <Link href="/#work" className="text-label inline-flex items-center gap-2 text-fg-muted transition-colors hover:text-fg">
            ← All work
          </Link>
          <p className="text-label mt-10 flex flex-wrap gap-x-4 gap-y-1 text-fg-muted">
            {meta && (
              <span className="inline-flex items-center gap-1.5">
                {meta.label}
              </span>
            )}
            {item.client && <span>{item.client}</span>}
            {item.year && <span>{item.year}</span>}
          </p>
          <h1 className="font-display text-hero mt-4 text-fg">{item.title}</h1>
          <p className="mt-6 max-w-[56ch] text-[18px] leading-[1.6] text-fg-muted">{item.summary}</p>

          <div className="mt-12">
            <ProjectPlayer item={item} />
          </div>

          <div className="mt-16 grid gap-12 md:mt-24 lg:grid-cols-12">
            <dl className="lg:col-span-4">
              {meta && <Fact label="Category">{meta.label}</Fact>}
              {item.client && <Fact label="Client">{item.client}</Fact>}
              {item.year && <Fact label="Year">{item.year}</Fact>}
              {item.duration && <Fact label="Running time">{item.duration}</Fact>}
              {views && <Fact label="Views">{views.replace(" views", "")}</Fact>}
            </dl>
            <div className="grid gap-10 md:grid-cols-2 lg:col-span-8 lg:pl-8">
              {item.brief && (
                <Reveal>
                  <h2 className="text-label text-fg-muted">The brief</h2>
                  <p className="mt-3 text-[17px] leading-[1.65] text-fg">{item.brief}</p>
                </Reveal>
              )}
              {item.whatWeMade.length > 0 && (
                <Reveal delay={0.05}>
                  <h2 className="text-label text-fg-muted">What I did</h2>
                  <ul className="mt-3 space-y-1 text-[17px] text-fg">
                    {item.whatWeMade.map((w) => (
                      <li key={w}>{w}</li>
                    ))}
                  </ul>
                </Reveal>
              )}
              {item.outcome && (
                <Reveal delay={0.1} className="md:col-span-2">
                  <h2 className="text-label text-fg-muted">The outcome</h2>
                  <p className="mt-3 max-w-[60ch] text-[17px] leading-[1.65] text-fg">{item.outcome}</p>
                </Reveal>
              )}
            </div>
          </div>

          {showCompare && (
            <section aria-labelledby="compare-title" className="mt-24 md:mt-32">
              <div className="mb-6 flex items-end justify-between gap-6">
                <h2 id="compare-title" className="font-display text-title text-fg">
                  Before / after
                </h2>
              </div>
              <BeforeAfter data={item.beforeAfter} palette={item.palette} />
            </section>
          )}

          {item.stills.length > 0 && (
            <section aria-labelledby="stills-title" className="mt-24 md:mt-32">
              <h2 id="stills-title" className="font-display text-title text-fg">
                Stills
              </h2>
              <ul className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
                {item.stills.map((src, i) => (
                  <li key={src} className={i === 0 ? "col-span-2 md:row-span-2" : ""}>
                    {/* eslint-disable-next-line @next/next/no-img-element -- CMS stills sized by the Sanity CDN */}
                    <img src={sizedImage(src, i === 0 ? 1600 : 800)} alt={`${item.title}, still ${i + 1}`} loading="lazy" className="aspect-video size-full rounded-lg object-cover" />
                  </li>
                ))}
              </ul>
            </section>
          )}

          {next && next.id !== item.id && (
            <Link href={`/work/${next.slug}`} className="group mt-28 grid items-end gap-6 border-t border-line pt-10 md:mt-36 md:grid-cols-12">
              <div className="md:col-span-7">
                <p className="text-label text-fg-muted">Next project</p>
                <p className="font-display text-title mt-3 text-fg transition-transform duration-500 ease-[var(--ease-out)] group-hover:translate-x-2">{next.title} →</p>
              </div>
              <div className="relative aspect-video overflow-hidden rounded-xl md:col-span-5">
                <Media video={next.preview} palette={next.palette} mode="inview" posterWidth={900} className="absolute inset-0 transition-transform duration-700 group-hover:scale-[1.03]" />
              </div>
            </Link>
          )}
        </div>
      </main>
      <FooterCta cta={content.cta} settings={content.settings} base="/" />
    </>
  );
}

function ProjectSkeleton() {
  return (
    <div className="container-site pt-36">
      <div className="shimmer h-4 w-24 rounded" />
      <div className="shimmer mt-10 h-24 w-2/3 rounded" />
      <div className="shimmer mt-12 aspect-video w-full rounded-xl" />
    </div>
  );
}

/** /work/<slug>: one page per project. */
export default function ProjectPage(props: PageProps<"/work/[slug]">) {
  return (
    <Suspense fallback={<ProjectSkeleton />}>
      <Project params={props.params} />
    </Suspense>
  );
}
