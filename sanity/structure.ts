import { orderableDocumentListDeskItem } from "@sanity/orderable-document-list";
import { Clapperboard, HelpCircle, Megaphone, MessageSquareQuote, Settings, Sparkles, Workflow } from "lucide-react";
import type { StructureResolver } from "sanity/structure";

/** Studio sidebar: three single pages + two drag-to-reorder lists. */
export const structure: StructureResolver = (S, context) =>
  S.list()
    .title("Website")
    .items([
      S.listItem()
        .title("Hero & showreel")
        .icon(Sparkles)
        .child(S.document().schemaType("hero").documentId("hero").title("Hero & showreel")),
      orderableDocumentListDeskItem({ type: "caseStudy", title: "Case studies (drag to reorder)", icon: Clapperboard, S, context }),
      S.listItem()
        .title("Process")
        .icon(Workflow)
        .child(S.document().schemaType("processSection").documentId("processSection").title("Process")),
      orderableDocumentListDeskItem({ type: "testimonial", title: "Testimonials (drag to reorder)", icon: MessageSquareQuote, S, context }),
      orderableDocumentListDeskItem({ type: "faq", title: "FAQ (drag to reorder)", icon: HelpCircle, S, context }),
      S.listItem()
        .title("Closing section")
        .icon(Megaphone)
        .child(S.document().schemaType("ctaSection").documentId("ctaSection").title("Closing section")),
      S.divider(),
      S.listItem()
        .title("Site settings")
        .icon(Settings)
        .child(S.document().schemaType("siteSettings").documentId("siteSettings").title("Site settings")),
    ]);
