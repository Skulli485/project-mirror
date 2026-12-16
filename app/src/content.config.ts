// Auftrag 019: typed content collections (Astro content layer). Blog posts are local Markdown files;
// the schema rejects unknown categories or authors at build time.
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { blogAuthors, blogCategorySlugs, type BlogAuthor } from './data/blog.ts';

const authorIds = Object.keys(blogAuthors) as [BlogAuthor, ...BlogAuthor[]];

const blog = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string().min(10),
    description: z.string().min(40).max(200),
    date: z.coerce.date(),
    category: z.enum(blogCategorySlugs),
    author: z.enum(authorIds),
  }),
});

export const collections = { blog };
