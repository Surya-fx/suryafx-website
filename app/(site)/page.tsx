import { Booking } from "@/components/booking/Booking";
import { FooterCta } from "@/components/cta/FooterCta";
import { Faq } from "@/components/faq/Faq";
import { Hero } from "@/components/hero/Hero";
import { Nav } from "@/components/nav/Nav";
import { Process } from "@/components/process/Process";
import { Testimonials } from "@/components/testimonials/Testimonials";
import { VideoModalProvider } from "@/components/work/VideoModalContext";
import { WorkGrid } from "@/components/work/WorkGrid";
import { getSiteContent } from "@/lib/content";
import { structuredData } from "@/lib/seo";

/** Page order: Home → Works → Process → Feedback → FAQ → Contact → footer. */
export default async function HomePage() {
  const content = await getSiteContent();
  const { settings, hero, work, process, faqs, testimonials, cta } = content;

  return (
    <>
      <script
        type="application/ld+json"
        // JSON-LD built from our own content; < is escaped so content can't close the tag.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData(content)).replace(/</g, "\\u003c") }}
      />
      <Nav settings={settings} />
      <VideoModalProvider work={work}>
        <main id="main">
          <Hero hero={hero} />
          <WorkGrid work={work} />
          <Process process={process} />
          <Testimonials items={testimonials} />
          <Faq faqs={faqs} />
          <Booking calLink={settings.calLink} email={settings.contactEmail} />
        </main>
      </VideoModalProvider>
      <FooterCta cta={cta} settings={settings} />
    </>
  );
}
