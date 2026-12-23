import { defineQuery } from "next-sanity";

const video = `{
  "mp4": mp4.asset->url,
  "webm": webm.asset->url,
  "poster": poster.asset->url,
  alt
}`;

/** Everything the one-page site needs, in a single round trip. */
export const siteQuery = defineQuery(`{
  "settings": *[_type == "siteSettings"][0]{
    studioName, seoTitle, seoDescription,
    "ogImage": ogImage.asset->url,
    "siteIcon": siteIcon.asset->url,
    "socials": coalesce(socials[]{platform, url}, []),
    calLink, contactEmail
  },
  "hero": *[_type == "hero"][0]{
    headline, subheadline, availability, ctaLabel,
    "disciplines": coalesce(disciplines, []),
    "clientLogos": coalesce(clientLogos[]{name, url, "logo": logo.asset->url}, []),
    "showreel": showreel${video},
    showreelLabel, showreelFullUrl
  },
  "work": *[_type == "caseStudy" && featured != false] | order(orderRank asc){
    "id": _id, title, "slug": slug.current, summary,
    "preview": coalesce(previewVideo${video}, {}),
    "film": coalesce(film${video}, {}),
    fullVideoUrl, brief,
    "whatWeMade": coalesce(whatWeMade, []),
    outcome, client, year, category, duration,
    "stills": coalesce(stills[].asset->url, []),
    "beforeAfter": select(defined(beforeAfter.before.asset) && defined(beforeAfter.after.asset) => {
      "before": beforeAfter.before.asset->url,
      "after": beforeAfter.after.asset->url,
      "beforeLabel": coalesce(beforeAfter.beforeLabel, "Before"),
      "afterLabel": coalesce(beforeAfter.afterLabel, "After")
    }, null)
  },
  "testimonials": *[_type == "testimonial"] | order(orderRank asc){ "id": _id, name, role, company, location, quote, "photo": photo.asset->url, "video": coalesce(video${video}, {}) },
  "process": *[_type == "processSection"][0]{ title, "steps": coalesce(steps[]{title, duration, description}, []) },
  "faqs": *[_type == "faq"] | order(orderRank asc){ "id": _id, question, answer },
  "cta": *[_type == "ctaSection"][0]{ headlineStart, headlineEnd, body, ctaLabel }
}`);
