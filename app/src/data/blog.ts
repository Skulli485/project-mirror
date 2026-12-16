// Auftrag 019 – blog structure (P-022 list, P-036 category, P-037 article, P-038 page 2). Posts are a
// typed content collection (src/content.config.ts, src/content/blog/*.md); this file holds the
// categories, page size and authors. Everything is synthetic demonstration content.

export const blogCategories = [
  {
    slug: 'build-notes',
    label: 'Build notes',
    description: 'How parts of the product are built, measured and changed.',
  },
  {
    slug: 'design-decisions',
    label: 'Design decisions',
    description: 'Why the product looks and behaves the way it does, and what was left out.',
  },
  {
    slug: 'guides',
    label: 'Guides',
    description: 'Short, practical walkthroughs for planning work with a small team.',
  },
] as const;

export type BlogCategory = (typeof blogCategories)[number]['slug'];

export const blogCategorySlugs = blogCategories.map((category) => category.slug) as [
  BlogCategory,
  ...BlogCategory[],
];

export function blogCategory(slug: BlogCategory) {
  const category = blogCategories.find((entry) => entry.slug === slug);
  if (!category) throw new Error(`Unknown blog category ${slug}`);
  return category;
}

/** Posts per list page: one featured, four cards, the rest as a compact list (P-022). */
export const BLOG_PAGE_SIZE = 8;

export const blogAuthors = {
  RC: 'Rae C.',
  TW: 'Tomás W.',
  AO: 'Ada O.',
  IV: 'Ilya V.',
  NH: 'Noor H.',
} as const;

export type BlogAuthor = keyof typeof blogAuthors;

export const EDITORIAL_NOTICE =
  'Demonstration content: posts, releases, templates and integrations on these pages are synthetic examples written for this reconstruction. Names are invented.';

/** Rough reading time from the raw Markdown body (220 words per minute, at least one). */
export function readingMinutes(body: string | undefined): number {
  const words = (body ?? '').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

export const blogPageRoute = (page: number) => (page <= 1 ? '/blog' : `/blog/page/${page}`);
