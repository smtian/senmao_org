import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const domainEnum = z.enum([
  'metagenomics',
  'microbial-ecology',
  'computational-biology',
  'protein-families',
  'bioinformatics',
]);

const blog = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string().max(180),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    category: z.enum(['Research Note', 'Methods', 'Tutorial', 'Essay', 'Field Note']),
    tags: z.array(z.string()).default([]),
    hasMath: z.boolean().default(false),
    draft: z.boolean().default(false),
    relatedResearchIds: z.array(z.string()).default([]),
    ogImage: z.string().optional(),
    isSampleFixture: z.boolean().default(false),
  }),
});

const research = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/research' }),
  schema: z.object({
    title: z.string(),
    shortTitle: z.string().optional(),
    summary: z.string(),
    status: z.enum(['Active', 'Ongoing', 'Completed', 'Exploratory']),
    period: z.string(),
    domains: z.array(domainEnum).min(1),
    order: z.number().int().default(100),
    featured: z.boolean().default(false),
    collaborators: z.array(z.string()).default([]),
    funding: z.array(z.string()).default([]),
    repoUrl: z.url().optional(),
    dataUrl: z.url().optional(),
    relatedPublicationIds: z.array(z.string()).default([]),
    relatedToolIds: z.array(z.string()).default([]),
    isSampleFixture: z.boolean().default(false),
  }),
});

const publications = defineCollection({
  loader: glob({ pattern: '**/*.{yaml,yml,json}', base: './src/content/publications' }),
  schema: z.object({
    title: z.string(),
    authors: z
      .array(
        z.object({
          name: z.string(),
          family: z.string().optional(),
          given: z.string().optional(),
          isSelf: z.boolean().default(false),
          isCoFirst: z.boolean().default(false),
          isCorresponding: z.boolean().default(false),
        })
      )
      .min(1),
    year: z.number().int().min(1990).max(2100),
    month: z.number().int().min(1).max(12).optional(),
    venue: z.string(),
    shortVenue: z.string().optional(),
    oral: z.boolean().default(false),
    type: z.enum(['journal', 'preprint', 'conference', 'software', 'chapter', 'thesis']),
    status: z.enum(['published', 'in-press', 'preprint', 'submitted']).default('published'),
    // Explicitly default to false so paywalled articles are never mislabeled Open Access
    openAccess: z.boolean().default(false),
    // Structured BibTeX fields aligned with Zotero / Better BibTeX imports
    citationKey: z.string().optional(),
    bibtexType: z
      .enum(['article', 'inproceedings', 'incollection', 'phdthesis', 'mastersthesis', 'misc', 'software'])
      .optional(),
    volume: z.string().optional(),
    issue: z.string().optional(),
    pages: z.string().optional(),
    publisher: z.string().optional(),
    booktitle: z.string().optional(),
    editor: z.string().optional(),
    eprint: z.string().optional(),
    archivePrefix: z.string().optional(),
    issn: z.string().optional(),
    isbn: z.string().optional(),
    url: z.url().optional(),
    doi: z.string().optional(),
    rawBibtex: z.string().optional(),
    domains: z.array(z.enum(['CS', 'BIO', 'Other'])).default([]),
    takeaway: z.string(),
    abstract: z.string().optional(),
    pdfUrl: z.url().optional(),
    preprintUrl: z.url().optional(),
    codeUrl: z.url().optional(),
    dataUrl: z.url().optional(),
    featured: z.boolean().default(false),
    isSampleFixture: z.boolean().default(false),
  }),
});

const lab = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/lab' }),
  schema: ({ image }) =>
    z.object({
      // Core required fields for Personal Lab portal
      title: z.string(),
      tagline: z.string(),
      category: z.enum(['Website', 'Scientific Software', 'Utility', 'Experiment']),
      status: z.enum(['Live', 'Beta', 'In Development', 'Local', 'Concept', 'Archived']),
      isSampleFixture: z.boolean().default(false),
      // Optional visual media (astro:assets)
      coverImage: image().optional(),
      coverAlt: z.string().optional(),
      screenshots: z
        .array(
          z.object({
            src: image(),
            alt: z.string(),
            caption: z.string().optional(),
          })
        )
        .default([]),
      // Optional links & runtime metadata (supports undeployed, private, and non-scientific projects)
      launchUrl: z.url().optional(),
      repoUrl: z.url().optional(),
      docsUrl: z.url().optional(),
      runtimeType: z
        .enum([
          'Web App',
          'Static Site',
          'Client-Side / WebAssembly',
          'Static SPA',
          'External Compute',
          'CLI / Library',
          'Local Script',
        ])
        .optional(),
      version: z.string().optional(),
      lastUpdated: z.coerce.date().optional(),
      domains: z.array(z.string()).default([]),
      tags: z.array(z.string()).default([]),
      stack: z.array(z.string()).default([]),
      // Optional license — NEVER implicitly default to MIT
      license: z.string().min(1).optional(),
      paperId: z.string().optional(),
      doi: z.string().optional(),
      citation: z.string().optional(),
      featured: z.boolean().default(false),
      order: z.number().int().default(100),
    }),
});

export const collections = { blog, research, publications, lab };
