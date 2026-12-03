/** Project types, shown on the right of each work card ("Launch video", "Explainer"…). */
export const CATEGORIES = {
  "launch-video": { label: "Launch video" },
  explainer: { label: "Explainer" },
  "product-animation": { label: "Product animation" },
  recreation: { label: "Recreation" },
} as const;

export type Category = keyof typeof CATEGORIES;

export const CATEGORY_OPTIONS = Object.entries(CATEGORIES).map(([value, c]) => ({ value, title: c.label }));

export function categoryMeta(c?: string | null) {
  return c && c in CATEGORIES ? CATEGORIES[c as Category] : null;
}
